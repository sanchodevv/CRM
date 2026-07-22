-- Create organization_members table for staff management and roles
CREATE TABLE IF NOT EXISTS public.organization_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin', -- 'director' | 'admin' | 'teacher'
    password_hint TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

-- Permissive policies for workspace interaction
CREATE POLICY "Allow read access to organization_members" ON public.organization_members FOR SELECT USING (true);
CREATE POLICY "Allow insert access to organization_members" ON public.organization_members FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to organization_members" ON public.organization_members FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to organization_members" ON public.organization_members FOR DELETE USING (true);
