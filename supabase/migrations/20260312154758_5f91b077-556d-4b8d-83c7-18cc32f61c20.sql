CREATE INDEX IF NOT EXISTS idx_agency_users_billing_day ON public.agency_users (billing_day_of_month);
CREATE INDEX IF NOT EXISTS idx_agency_users_billing_status ON public.agency_users (billing_status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_grace_period ON public.subscriptions (grace_period_ends_at) WHERE grace_period_active = true;