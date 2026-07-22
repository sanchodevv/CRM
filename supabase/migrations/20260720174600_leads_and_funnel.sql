-- Create leads table for Sales Funnel and lead tracking
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    interested_course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'new', -- 'new' | 'contacted' | 'trial' | 'converted' | 'lost'
    source TEXT NOT NULL DEFAULT 'instagram', -- 'instagram' | 'telegram' | 'website' | 'walkin' | 'recommendation'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Permissive policies
CREATE POLICY "Allow read access to leads" ON public.leads FOR SELECT USING (true);
CREATE POLICY "Allow insert access to leads" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to leads" ON public.leads FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to leads" ON public.leads FOR DELETE USING (true);
