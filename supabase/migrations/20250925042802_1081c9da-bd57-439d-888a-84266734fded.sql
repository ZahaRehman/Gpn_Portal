-- Enable RLS on plan_limits table (it has policies but RLS wasn't enabled)
ALTER TABLE public.plan_limits ENABLE ROW LEVEL SECURITY;

-- Enable RLS on subscriptions table (it has policies but RLS wasn't enabled)  
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;