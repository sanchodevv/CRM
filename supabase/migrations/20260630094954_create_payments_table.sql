/*
# Create payments table (single-tenant, no auth)

1. New Tables
- `payments`
  - `id` (uuid, primary key)
  - `student_id` (uuid, foreign key to students)
  - `course_id` (uuid, foreign key to courses)
  - `amount` (integer, payment amount in soums)
  - `payment_date` (date, when payment was made)
  - `month` (text, which month the payment is for, e.g., "2026-06")
  - `notes` (text, optional notes)
  - `created_at` (timestamp)

2. Security
- Enable RLS on `payments`.
- Allow anon + authenticated CRUD for single-tenant app.
*/

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  month text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_payments" ON payments;
CREATE POLICY "anon_select_payments" ON payments FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_payments" ON payments;
CREATE POLICY "anon_insert_payments" ON payments FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_payments" ON payments;
CREATE POLICY "anon_update_payments" ON payments FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_payments" ON payments;
CREATE POLICY "anon_delete_payments" ON payments FOR DELETE
  TO anon, authenticated USING (true);

-- Index for common queries
CREATE INDEX IF NOT EXISTS idx_payments_student_id ON payments(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_course_id ON payments(course_id);
CREATE INDEX IF NOT EXISTS idx_payments_month ON payments(month);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);
