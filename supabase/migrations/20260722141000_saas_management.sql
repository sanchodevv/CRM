-- Create saas_payments table to track B2B subscription payments from learning centers to SaaS owner
CREATE TABLE IF NOT EXISTS public.saas_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    org_name TEXT NOT NULL,
    amount TEXT NOT NULL,
    receipt_img TEXT,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
    months INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.saas_payments ENABLE ROW LEVEL SECURITY;

-- Allow all actions for easy management
CREATE POLICY "Allow select on saas_payments" ON public.saas_payments FOR SELECT USING (true);
CREATE POLICY "Allow insert on saas_payments" ON public.saas_payments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on saas_payments" ON public.saas_payments FOR UPDATE USING (true);
CREATE POLICY "Allow delete on saas_payments" ON public.saas_payments FOR DELETE USING (true);
