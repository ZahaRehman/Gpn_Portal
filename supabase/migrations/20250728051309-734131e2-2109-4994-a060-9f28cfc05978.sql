-- Create agents table
CREATE TABLE public.agents (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agency_id uuid NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  type text NOT NULL DEFAULT 'DEFAULT',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;

-- Create policies for agent access
CREATE POLICY "Users can view their own agents" 
ON public.agents 
FOR SELECT 
USING (agency_id IN (
  SELECT id FROM agency_users WHERE email = auth.email()
));

CREATE POLICY "Users can create their own agents" 
ON public.agents 
FOR INSERT 
WITH CHECK (agency_id IN (
  SELECT id FROM agency_users WHERE email = auth.email()
));

CREATE POLICY "Users can update their own agents" 
ON public.agents 
FOR UPDATE 
USING (agency_id IN (
  SELECT id FROM agency_users WHERE email = auth.email()
));

CREATE POLICY "Users can delete their own agents" 
ON public.agents 
FOR DELETE 
USING (agency_id IN (
  SELECT id FROM agency_users WHERE email = auth.email()
));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_agents_updated_at
BEFORE UPDATE ON public.agents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();