-- Create public_feedback table for Landing page testimonials
CREATE TABLE public_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT,
  text TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public_feedback ENABLE ROW LEVEL SECURITY;

-- Allow public insert to public_feedback
CREATE POLICY "Allow public insert to public_feedback" 
ON public_feedback 
FOR INSERT 
WITH CHECK (true);

-- Allow public select of public_feedback
CREATE POLICY "Allow public select of public_feedback" 
ON public_feedback 
FOR SELECT 
USING (true);
