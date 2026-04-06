-- ============================================================
-- Update activate_billing_on_upload_session trigger:
-- - Keep the behavior of activating billing_status
-- - Stop writing day-based scheduling fields (billing_day_of_month)
-- ============================================================

CREATE OR REPLACE FUNCTION public.activate_billing_on_upload_session()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.agency_users
  SET
    billing_status = 'active'
  WHERE id = NEW.agency_id
    AND billing_status = 'inactive'
    AND EXISTS (
      SELECT 1
      FROM public.subscriptions s
      WHERE s.agency_id = NEW.agency_id
        AND s.stripe_customer_id IS NOT NULL
    );

  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.activate_billing_on_upload_session() IS
  'Trigger: when a listing file upload session is created, activate billing for the agency (set billing_status) if still inactive and they have a Stripe customer. Anchor scheduling is set from first successful Stripe payment.';

