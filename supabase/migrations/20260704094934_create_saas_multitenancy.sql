
-- Organizations table (each learning center is one org)
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'trial',
  trial_ends_at timestamptz NOT NULL DEFAULT now() + interval '14 days',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(owner_id)
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_org" ON organizations FOR SELECT
  TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "insert_own_org" ON organizations FOR INSERT
  TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "update_own_org" ON organizations FOR UPDATE
  TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "delete_own_org" ON organizations FOR DELETE
  TO authenticated USING (owner_id = auth.uid());

-- Helper: get current user's org_id
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT id FROM organizations WHERE owner_id = auth.uid() LIMIT 1;
$$;

-- Add org_id to all data tables
ALTER TABLE courses ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE students ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE rooms ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE payments ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE attendance ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE schedule ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE student_courses ADD COLUMN org_id uuid REFERENCES organizations(id) ON DELETE CASCADE;

-- Indexes for performance
CREATE INDEX idx_courses_org ON courses(org_id);
CREATE INDEX idx_students_org ON students(org_id);
CREATE INDEX idx_rooms_org ON rooms(org_id);
CREATE INDEX idx_payments_org ON payments(org_id);
CREATE INDEX idx_attendance_org ON attendance(org_id);
CREATE INDEX idx_schedule_org ON schedule(org_id);
CREATE INDEX idx_student_courses_org ON student_courses(org_id);

-- Drop old open policies and create org-scoped ones for courses
DROP POLICY "select_courses" ON courses;
DROP POLICY "insert_courses" ON courses;
DROP POLICY "update_courses" ON courses;
DROP POLICY "delete_courses" ON courses;

CREATE POLICY "select_courses" ON courses FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_courses" ON courses FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_courses" ON courses FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_courses" ON courses FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());

-- Students
DROP POLICY "select_students" ON students;
DROP POLICY "insert_students" ON students;
DROP POLICY "update_students" ON students;
DROP POLICY "delete_students" ON students;

CREATE POLICY "select_students" ON students FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_students" ON students FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_students" ON students FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_students" ON students FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());

-- student_courses
DROP POLICY "select_student_courses" ON student_courses;
DROP POLICY "insert_student_courses" ON student_courses;
DROP POLICY "update_student_courses" ON student_courses;
DROP POLICY "delete_student_courses" ON student_courses;

CREATE POLICY "select_student_courses" ON student_courses FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_student_courses" ON student_courses FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_student_courses" ON student_courses FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_student_courses" ON student_courses FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());

-- Attendance
DROP POLICY "select_attendance" ON attendance;
DROP POLICY "insert_attendance" ON attendance;
DROP POLICY "update_attendance" ON attendance;
DROP POLICY "delete_attendance" ON attendance;

CREATE POLICY "select_attendance" ON attendance FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_attendance" ON attendance FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_attendance" ON attendance FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_attendance" ON attendance FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());

-- Payments
DROP POLICY IF EXISTS "anon_select_payments" ON payments;
DROP POLICY IF EXISTS "anon_insert_payments" ON payments;
DROP POLICY IF EXISTS "anon_update_payments" ON payments;
DROP POLICY IF EXISTS "anon_delete_payments" ON payments;

CREATE POLICY "select_payments" ON payments FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_payments" ON payments FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_payments" ON payments FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_payments" ON payments FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());

-- Rooms
DROP POLICY IF EXISTS "anon_select_rooms" ON rooms;
DROP POLICY IF EXISTS "anon_insert_rooms" ON rooms;
DROP POLICY IF EXISTS "anon_update_rooms" ON rooms;
DROP POLICY IF EXISTS "anon_delete_rooms" ON rooms;

CREATE POLICY "select_rooms" ON rooms FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_rooms" ON rooms FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_rooms" ON rooms FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_rooms" ON rooms FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());

-- Schedule
DROP POLICY IF EXISTS "anon_select_schedule" ON schedule;
DROP POLICY IF EXISTS "anon_insert_schedule" ON schedule;
DROP POLICY IF EXISTS "anon_update_schedule" ON schedule;
DROP POLICY IF EXISTS "anon_delete_schedule" ON schedule;

CREATE POLICY "select_schedule" ON schedule FOR SELECT
  TO authenticated USING (org_id = get_user_org_id());
CREATE POLICY "insert_schedule" ON schedule FOR INSERT
  TO authenticated WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "update_schedule" ON schedule FOR UPDATE
  TO authenticated USING (org_id = get_user_org_id()) WITH CHECK (org_id = get_user_org_id());
CREATE POLICY "delete_schedule" ON schedule FOR DELETE
  TO authenticated USING (org_id = get_user_org_id());
