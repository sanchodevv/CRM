-- Create custom_roles table for dynamic roles and module permissions
CREATE TABLE IF NOT EXISTS public.custom_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb, -- e.g. ["dashboard", "leads", "students", "payments"]
    is_system BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.custom_roles ENABLE ROW LEVEL SECURITY;

-- Permissive policies for custom_roles
CREATE POLICY "Allow read access to custom_roles" ON public.custom_roles FOR SELECT USING (true);
CREATE POLICY "Allow insert access to custom_roles" ON public.custom_roles FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to custom_roles" ON public.custom_roles FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to custom_roles" ON public.custom_roles FOR DELETE USING (true);
