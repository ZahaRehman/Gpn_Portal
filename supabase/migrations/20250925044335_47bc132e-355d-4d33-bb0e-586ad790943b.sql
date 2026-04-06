-- Populate plan_limits table with pricing tiers
INSERT INTO public.plan_limits (price_id, monthly_listing_limit) VALUES
('price_starter_165', 50),
('price_growth_260', 200),
('price_professional_510', 1000),
('price_enterprise_950', 5000),
('price_elite_1900', 15000)
ON CONFLICT (price_id) DO UPDATE SET
monthly_listing_limit = EXCLUDED.monthly_listing_limit;