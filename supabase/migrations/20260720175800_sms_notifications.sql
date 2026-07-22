-- Create sms_logs table for tracking sent SMS notifications
CREATE TABLE IF NOT EXISTS public.sms_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    recipient_phone TEXT NOT NULL,
    recipient_name TEXT,
    message_text TEXT NOT NULL,
    sms_type TEXT NOT NULL DEFAULT 'debt', -- 'debt' | 'attendance' | 'lead' | 'bulk' | 'custom'
    status TEXT NOT NULL DEFAULT 'delivered', -- 'delivered' | 'pending' | 'failed'
    sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.sms_logs ENABLE ROW LEVEL SECURITY;

-- Permissive policies
CREATE POLICY "Allow read access to sms_logs" ON public.sms_logs FOR SELECT USING (true);
CREATE POLICY "Allow insert access to sms_logs" ON public.sms_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to sms_logs" ON public.sms_logs FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to sms_logs" ON public.sms_logs FOR DELETE USING (true);
