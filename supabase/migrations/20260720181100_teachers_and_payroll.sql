-- Create teachers and teacher_payroll tables for salary calculation
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    subject TEXT,
    salary_type TEXT NOT NULL DEFAULT 'percent', -- 'percent' | 'per_student' | 'fixed'
    salary_value NUMERIC NOT NULL DEFAULT 40, -- 40% or 100,000 so'm per student or 5,000,000 fixed
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.teacher_payroll (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES public.teachers(id) ON DELETE CASCADE,
    month TEXT NOT NULL,
    calculated_salary NUMERIC NOT NULL DEFAULT 0,
    paid_amount NUMERIC NOT NULL DEFAULT 0,
    payment_type TEXT DEFAULT 'cash', -- 'cash' | 'card' | 'click'
    notes TEXT,
    paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_payroll ENABLE ROW LEVEL SECURITY;

-- Permissive policies
CREATE POLICY "Allow read access to teachers" ON public.teachers FOR SELECT USING (true);
CREATE POLICY "Allow insert access to teachers" ON public.teachers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to teachers" ON public.teachers FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to teachers" ON public.teachers FOR DELETE USING (true);

CREATE POLICY "Allow read access to teacher_payroll" ON public.teacher_payroll FOR SELECT USING (true);
CREATE POLICY "Allow insert access to teacher_payroll" ON public.teacher_payroll FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to teacher_payroll" ON public.teacher_payroll FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to teacher_payroll" ON public.teacher_payroll FOR DELETE USING (true);
