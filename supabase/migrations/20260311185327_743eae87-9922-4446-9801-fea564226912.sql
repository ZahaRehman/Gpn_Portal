
-- ============================================================
-- ALTER: subscriptions — add billing cycle tracking & grace period
-- ============================================================

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS current_billing_cycle_id uuid REFERENCES public.monthly_billing_cycles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS grace_period_active boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS grace_period_ends_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_subscriptions_billing_cycle ON public.subscriptions (current_billing_cycle_id);

-- ============================================================
-- ALTER: agency_users — add billing model & status columns
-- ============================================================

ALTER TABLE public.agency_users
  ADD COLUMN IF NOT EXISTS billing_model_type public.billing_model_type,
  ADD COLUMN IF NOT EXISTS billing_status public.billing_status NOT NULL DEFAULT 'inactive',
  ADD COLUMN IF NOT EXISTS account_approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS billing_day_of_month integer,
  ADD COLUMN IF NOT EXISTS last_billing_date date;
