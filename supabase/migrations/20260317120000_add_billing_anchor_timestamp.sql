-- ============================================================
-- Billing anchor timestamp (UTC) + hourly scheduling fields
-- ============================================================
-- New source of truth:
--   agency_users.billing_anchor_at (timestamptz, UTC)
-- Hourly runner uses:
--   agency_users.next_billing_at (timestamptz, UTC)
-- Operational tracking:
--   agency_users.last_billed_at (timestamptz, UTC)
--
-- Notes:
-- - We keep billing_day_of_month for compatibility/backfill, but stop using it for scheduling.
-- - Backfill uses a deterministic anchor time of 00:00:00Z on the next occurrence of billing_day_of_month.
-- ============================================================

ALTER TABLE public.agency_users
  ADD COLUMN IF NOT EXISTS billing_anchor_at timestamptz,
  ADD COLUMN IF NOT EXISTS next_billing_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_billed_at timestamptz;

-- Helpful partial index for the hourly runner
CREATE INDEX IF NOT EXISTS idx_agency_users_next_billing_at_active
  ON public.agency_users (next_billing_at)
  WHERE billing_status IN ('active', 'grace_period');

-- ============================================================
-- Backfill strategy (safe + deterministic)
-- ============================================================
-- For agencies that already have a billing_day_of_month but no anchor:
--   billing_anchor_at = next occurrence of that day at 00:00Z (clamped to month length)
--   next_billing_at   = billing_anchor_at
--
-- This ensures the first anchor-based run does not create an immediate surprise time-of-day;
-- you can later refine anchors via Stripe payment timestamps as they occur.
WITH candidates AS (
  SELECT
    id,
    billing_day_of_month,
    now() AT TIME ZONE 'utc' AS now_utc
  FROM public.agency_users
  WHERE billing_anchor_at IS NULL
    AND billing_day_of_month IS NOT NULL
),
computed AS (
  SELECT
    id,
    billing_day_of_month,
    -- Start from current month at 00:00Z on the requested day (clamp)
    make_timestamptz(
      EXTRACT(YEAR FROM now_utc)::int,
      EXTRACT(MONTH FROM now_utc)::int,
      LEAST(
        billing_day_of_month,
        EXTRACT(DAY FROM (date_trunc('month', now_utc)::date + interval '1 month - 1 day'))::int
      ),
      0, 0, 0,
      'UTC'
    ) AS this_month_anchor
  FROM candidates
),
finalized AS (
  SELECT
    id,
    CASE
      WHEN this_month_anchor >= (date_trunc('hour', now()) AT TIME ZONE 'utc')
        THEN this_month_anchor
      ELSE
        -- Next month at 00:00Z, same requested day (clamped)
        make_timestamptz(
          EXTRACT(YEAR FROM (this_month_anchor + interval '1 month'))::int,
          EXTRACT(MONTH FROM (this_month_anchor + interval '1 month'))::int,
          LEAST(
            billing_day_of_month,
            EXTRACT(DAY FROM (date_trunc('month', (this_month_anchor + interval '1 month'))::date + interval '1 month - 1 day'))::int
          ),
          0, 0, 0,
          'UTC'
        )
    END AS anchor_at
  FROM computed
)
UPDATE public.agency_users au
SET
  billing_anchor_at = f.anchor_at,
  next_billing_at = f.anchor_at
FROM finalized f
WHERE au.id = f.id
  AND au.billing_anchor_at IS NULL;

