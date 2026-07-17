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
