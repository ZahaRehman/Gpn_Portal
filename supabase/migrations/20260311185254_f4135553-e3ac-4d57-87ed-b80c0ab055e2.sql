
-- ============================================================
-- BILLING SCHEMA: Enums
-- ============================================================

CREATE TYPE public.billing_model_type AS ENUM ('subscription', 'single_listing_pass');
CREATE TYPE public.billing_status AS ENUM ('active', 'grace_period', 'suspended', 'inactive');
CREATE TYPE public.billing_cycle_status AS ENUM ('pending', 'invoiced', 'paid', 'failed', 'grace_period');

-- ============================================================
-- TABLE 1: monthly_billing_cycles
-- Purpose: Store billing info for each agency per billing period
-- ============================================================

CREATE TABLE public.monthly_billing_cycles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES public.agency_users(id) ON DELETE CASCADE,
  billing_period_start timestamptz NOT NULL,
  billing_period_end timestamptz NOT NULL,
  billing_model_type public.billing_model_type NOT NULL DEFAULT 'subscription',
  active_listing_count integer NOT NULL DEFAULT 0,
  base_fee numeric(10,2) NOT NULL DEFAULT 0,
  additional_listing_fee numeric(10,2) NOT NULL DEFAULT 0,
  setup_fee numeric(10,2) NOT NULL DEFAULT 0,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  is_first_month boolean NOT NULL DEFAULT false,
  status public.billing_cycle_status NOT NULL DEFAULT 'pending',
  stripe_invoice_id text,
  stripe_payment_intent_id text,
  grace_period_ends_at timestamptz,
  calculation_formula text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (agency_id, billing_period_start)
);

CREATE INDEX idx_monthly_billing_cycles_agency_id ON public.monthly_billing_cycles (agency_id);
CREATE INDEX idx_monthly_billing_cycles_status ON public.monthly_billing_cycles (status);

ALTER TABLE public.monthly_billing_cycles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agencies can view own billing cycles"
  ON public.monthly_billing_cycles FOR SELECT
  TO authenticated
  USING (agency_id IN (
    SELECT id FROM public.agency_users WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Admins can view all billing cycles"
  ON public.monthly_billing_cycles FOR SELECT
  TO public
  USING (get_current_admin_role() IN ('gpn_admin', 'gpn_super_admin'));

-- ============================================================
-- TABLE 2: billing_listing_snapshots
-- Purpose: Track which listings were counted for billing
-- ============================================================

CREATE TABLE public.billing_listing_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  billing_cycle_id uuid NOT NULL REFERENCES public.monthly_billing_cycles(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  property_listing_id text,
  snapshot_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_billing_listing_snapshots_cycle ON public.billing_listing_snapshots (billing_cycle_id);
CREATE INDEX idx_billing_listing_snapshots_listing ON public.billing_listing_snapshots (listing_id);

ALTER TABLE public.billing_listing_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agencies can view own listing snapshots"
  ON public.billing_listing_snapshots FOR SELECT
  TO authenticated
  USING (billing_cycle_id IN (
    SELECT id FROM public.monthly_billing_cycles
    WHERE agency_id IN (
      SELECT id FROM public.agency_users WHERE email = auth.jwt() ->> 'email'
    )
  ));

CREATE POLICY "Admins can view all listing snapshots"
  ON public.billing_listing_snapshots FOR SELECT
  TO public
  USING (get_current_admin_role() IN ('gpn_admin', 'gpn_super_admin'));

-- ============================================================
-- TABLE 3: single_listing_passes
-- Purpose: Track individual single listing pass purchases
-- ============================================================

CREATE TABLE public.single_listing_passes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES public.agency_users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  property_listing_id text,
  purchase_price numeric(10,2) NOT NULL DEFAULT 245.00,
  valid_days integer NOT NULL DEFAULT 120,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  extension_price numeric(10,2) NOT NULL DEFAULT 30.00,
  extensions_count integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  stripe_payment_intent_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_single_listing_passes_agency ON public.single_listing_passes (agency_id);
CREATE INDEX idx_single_listing_passes_expires ON public.single_listing_passes (agency_id, expires_at);
CREATE INDEX idx_single_listing_passes_active ON public.single_listing_passes (is_active) WHERE is_active = true;

ALTER TABLE public.single_listing_passes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agencies can view own listing passes"
  ON public.single_listing_passes FOR SELECT
  TO authenticated
  USING (agency_id IN (
    SELECT id FROM public.agency_users WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Agencies can insert own listing passes"
  ON public.single_listing_passes FOR INSERT
  TO authenticated
  WITH CHECK (agency_id IN (
    SELECT id FROM public.agency_users WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Agencies can update own listing passes"
  ON public.single_listing_passes FOR UPDATE
  TO authenticated
  USING (agency_id IN (
    SELECT id FROM public.agency_users WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Admins can view all listing passes"
  ON public.single_listing_passes FOR SELECT
  TO public
  USING (get_current_admin_role() IN ('gpn_admin', 'gpn_super_admin'));

-- ============================================================
-- TABLE 4: billing_audit_log
-- Purpose: Audit trail for billing actions
-- ============================================================

CREATE TABLE public.billing_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  billing_cycle_id uuid REFERENCES public.monthly_billing_cycles(id) ON DELETE SET NULL,
  agency_id uuid NOT NULL REFERENCES public.agency_users(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  previous_value jsonb,
  new_value jsonb,
  formula_used text,
  calculated_by text NOT NULL DEFAULT 'system',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_billing_audit_log_cycle ON public.billing_audit_log (billing_cycle_id);
CREATE INDEX idx_billing_audit_log_agency ON public.billing_audit_log (agency_id);

ALTER TABLE public.billing_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agencies can view own audit logs"
  ON public.billing_audit_log FOR SELECT
  TO authenticated
  USING (agency_id IN (
    SELECT id FROM public.agency_users WHERE email = auth.jwt() ->> 'email'
  ));

CREATE POLICY "Admins can view all audit logs"
  ON public.billing_audit_log FOR SELECT
  TO public
  USING (get_current_admin_role() IN ('gpn_admin', 'gpn_super_admin'));

-- ============================================================
-- updated_at triggers for new tables
-- ============================================================

CREATE TRIGGER set_updated_at_monthly_billing_cycles
  BEFORE UPDATE ON public.monthly_billing_cycles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER set_updated_at_single_listing_passes
  BEFORE UPDATE ON public.single_listing_passes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
