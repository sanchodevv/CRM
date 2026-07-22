export interface Course {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Student {
  id: string;
  full_name: string;
  phone: string;
  age: number;
  registered_at: string;
  created_at: string;
}

export interface StudentCourse {
  id: string;
  student_id: string;
  course_id: string;
  assigned_at: string;
  student?: Student;
  course?: Course;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  course_id: string;
  date: string;
  present: boolean;
  created_at: string;
  student?: Student;
}

export interface Payment {
  id: string;
  student_id: string;
  course_id: string;
  amount: number;
  payment_date: string;
  month: string;
  notes: string | null;
  created_at: string;
  student?: Student;
  course?: Course;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  created_at: string;
}

export interface ScheduleEntry {
  id: string;
  course_id: string;
  room_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  teacher_name: string | null;
  created_at: string;
  course?: Course;
  room?: Room;
}

export type LeadStatus = 'new' | 'contacted' | 'trial' | 'converted' | 'lost';
export type LeadSource = 'instagram' | 'telegram' | 'website' | 'walkin' | 'recommendation';

export interface Lead {
  id: string;
  full_name: string;
  phone: string;
  interested_course_id: string | null;
  status: LeadStatus;
  source: LeadSource;
  notes: string | null;
  created_at: string;
  updated_at?: string;
  course?: Course;
}

export type SmsType = 'debt' | 'attendance' | 'lead' | 'bulk' | 'custom';
export type SmsStatus = 'delivered' | 'pending' | 'failed';

export interface SmsLog {
  id: string;
  recipient_phone: string;
  recipient_name: string | null;
  message_text: string;
  sms_type: SmsType;
  status: SmsStatus;
  sent_at: string;
}

export type SalaryType = 'percent' | 'per_student' | 'fixed';

export interface Teacher {
  id: string;
  full_name: string;
  phone: string;
  subject: string | null;
  salary_type: SalaryType;
  salary_value: number;
  created_at: string;
}

export interface TeacherPayroll {
  id: string;
  teacher_id: string;
  month: string;
  calculated_salary: number;
  paid_amount: number;
  payment_type: string;
  notes: string | null;
  paid_at: string;
  teacher?: Teacher;
}

export interface Exam {
  id: string;
  course_id: string;
  title: string;
  exam_date: string;
  max_score: number;
  passing_score: number;
  created_at: string;
  course?: Course;
}

export interface ExamResult {
  id: string;
  exam_id: string;
  student_id: string;
  score: number;
  passed: boolean;
  notes: string | null;
  created_at: string;
  student?: Student;
  exam?: Exam;
}

export interface Certificate {
  id: string;
  student_id: string;
  course_id: string;
  certificate_no: string;
  issue_date: string;
  grade: string;
  qr_code_url: string | null;
  created_at: string;
  student?: Student;
  course?: Course;
}

export type CrmModuleKey =
  | 'dashboard'
  | 'leads'
  | 'students'
  | 'courses'
  | 'schedule'
  | 'attendance'
  | 'payments'
  | 'analytics'
  | 'teachers'
  | 'certificates'
  | 'sms'
  | 'settings'
  | 'roles';

export interface CustomRole {
  id: string;
  name: string;
  description: string | null;
  permissions: CrmModuleKey[];
  is_system?: boolean;
  created_at: string;
}

export interface OrganizationMember {
  id: string;
  org_id?: string;
  full_name: string;
  email: string;
  role: string;
  password_hint?: string;
  created_at: string;
}



