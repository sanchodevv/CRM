-- Create saas_consultations table for public consultation requests
CREATE TABLE saas_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT DEFAULT 'new', -- 'new', 'called', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE saas_consultations ENABLE ROW LEVEL SECURITY;

-- Allow public inserts to saas_consultations
CREATE POLICY "Allow public inserts on saas_consultations" 
ON saas_consultations 
FOR INSERT 
WITH CHECK (true);

-- Allow public select of saas_consultations
CREATE POLICY "Allow public select on saas_consultations" 
ON saas_consultations 
FOR SELECT 
USING (true);

-- Allow public updates to saas_consultations (e.g., status changes by super admin)
CREATE POLICY "Allow public updates on saas_consultations" 
ON saas_consultations 
FOR UPDATE 
USING (true);
