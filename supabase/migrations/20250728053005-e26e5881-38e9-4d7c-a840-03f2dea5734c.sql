-- Drop the existing agents table and recreate with correct structure
DROP TABLE IF EXISTS public.agents CASCADE;

-- Create the agents table with correct structure
CREATE TABLE public.agents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agency_id UUID NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'DEFAULT',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own agents" 
ON public.agents 
FOR SELECT 
USING (agency_id IN ( 
  SELECT agency_users.id
  FROM agency_users
  WHERE agency_users.email = auth.email()
));

CREATE POLICY "Users can create their own agents" 
ON public.agents 
FOR INSERT 
WITH CHECK (agency_id IN ( 
  SELECT agency_users.id
  FROM agency_users
  WHERE agency_users.email = auth.email()
));

CREATE POLICY "Users can update their own agents" 
ON public.agents 
FOR UPDATE 
USING (agency_id IN ( 
  SELECT agency_users.id
  FROM agency_users
  WHERE agency_users.email = auth.email()
));

CREATE POLICY "Users can delete their own agents" 
ON public.agents 
FOR DELETE 
USING (agency_id IN ( 
  SELECT agency_users.id
  FROM agency_users
  WHERE agency_users.email = auth.email()
));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_agents_updated_at
BEFORE UPDATE ON public.agents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();