-- ============================================================
-- Activate billing when user uploads a listing file
-- When a row is inserted into agency_product_uploadsession,
-- set agency billing_status = 'active' and billing_day_of_month
-- so the agency is included in the billing run (only if currently inactive).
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
    billing_status = 'active',
    billing_day_of_month = EXTRACT(DAY FROM CURRENT_DATE)::integer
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
  'Trigger: when a listing file upload session is created, activate billing for the agency (set billing_status and billing_day_of_month) if still inactive and they have a Stripe customer.';

-- Trigger: after each insert into agency_product_uploadsession
CREATE TRIGGER trigger_activate_billing_on_upload_session
  AFTER INSERT ON public.agency_product_uploadsession
  FOR EACH ROW
  EXECUTE FUNCTION public.activate_billing_on_upload_session();
