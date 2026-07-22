-- Create exams, exam_results, and certificates tables
CREATE TABLE IF NOT EXISTS public.exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    exam_date DATE NOT NULL,
    max_score NUMERIC NOT NULL DEFAULT 100,
    passing_score NUMERIC NOT NULL DEFAULT 60,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.exam_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    score NUMERIC NOT NULL DEFAULT 0,
    passed BOOLEAN NOT NULL DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
    certificate_no TEXT UNIQUE NOT NULL,
    issue_date DATE NOT NULL,
    grade TEXT DEFAULT 'A',
    qr_code_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Permissive policies
CREATE POLICY "Allow read access to exams" ON public.exams FOR SELECT USING (true);
CREATE POLICY "Allow insert access to exams" ON public.exams FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to exams" ON public.exams FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to exams" ON public.exams FOR DELETE USING (true);

CREATE POLICY "Allow read access to exam_results" ON public.exam_results FOR SELECT USING (true);
CREATE POLICY "Allow insert access to exam_results" ON public.exam_results FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to exam_results" ON public.exam_results FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to exam_results" ON public.exam_results FOR DELETE USING (true);

CREATE POLICY "Allow read access to certificates" ON public.certificates FOR SELECT USING (true);
CREATE POLICY "Allow insert access to certificates" ON public.certificates FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update access to certificates" ON public.certificates FOR UPDATE USING (true);
CREATE POLICY "Allow delete access to certificates" ON public.certificates FOR DELETE USING (true);
