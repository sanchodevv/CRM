import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRole } from '../hooks/useRole';
import {
  Users, BookOpen, UserCheck, TrendingUp, DollarSign,
  Calendar, Clock, ArrowUp, ArrowDown, AlertCircle,
  UserPlus, ClipboardCheck, CreditCard, BarChart3, Lock
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Stats {
  totalStudents: number;
  totalCourses: number;
  todayAttendance: number;
  todayPresent: number;
  monthRevenue: number;
  lastMonthRevenue: number;
  totalPayments: number;
  newStudentsThisMonth: number;
}

interface CourseStat {
  course_name: string;
  student_count: number;
  color: string;
}

interface WeeklyAttendance {
  day: string;
  present: number;
  absent: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface RecentActivity {
  id: string;
  type: 'payment' | 'student' | 'attendance';
  title: string;
  description: string;
  time: string;
}

interface TodayClass {
  id: string;
  course_name: string;
  room_name: string;
  start_time: string;
  end_time: string;
  teacher_name: string | null;
}

const COURSE_COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
];

export default function Dashboard() {
  const { isDirector, roleName } = useRole();
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalCourses: 0,
    todayAttendance: 0,
    todayPresent: 0,
    monthRevenue: 0,
    lastMonthRevenue: 0,
    totalPayments: 0,
    newStudentsThisMonth: 0,
  });
  const [courseStats, setCourseStats] = useState<CourseStat[]>([]);
  const [weeklyAttendance, setWeeklyAttendance] = useState<WeeklyAttendance[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [todayClasses, setTodayClasses] = useState<TodayClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const lastMonth = now.getMonth() === 0
      ? `${now.getFullYear() - 1}-12`
      : `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`;

    // Fetch all data in parallel
    const [
      studentsRes,
      coursesRes,
      todayAttendanceRes,
      monthPaymentsRes,
      lastMonthPaymentsRes,
      totalPaymentsRes,
      newStudentsRes,
      courseStatsRes,
      weekAttendanceRes,
      monthlyPaymentsRes,
      recentPaymentsRes,
      recentStudentsRes,
      scheduleRes,
      roomsRes
    ] = await Promise.all([
      supabase.from('students').select('id', { count: 'exact', head: true }),
      supabase.from('courses').select('id', { count: 'exact', head: true }),
      supabase.from('attendance').select('present').eq('date', today),
      supabase.from('payments').select('amount').like('month', currentMonth + '%'),
      supabase.from('payments').select('amount').like('month', lastMonth + '%'),
      supabase.from('payments').select('id', { count: 'exact', head: true }),
      supabase.from('students').select('id').gte('registered_at', currentMonth + '-01'),
      supabase.from('student_courses').select('course_id, courses(name)').range(0, 999),
      supabase.from('attendance').select('date, present').gte('date', getDateDaysAgo(6)),
      supabase.from('payments').select('amount, month').order('month').limit(100),
      supabase.from('payments').select('*, students(full_name), courses(name)').order('created_at', { ascending: false }).limit(5),
      supabase.from('students').select('full_name, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('schedule').select('*, courses(name), rooms(name)').eq('day_of_week', getDayOfWeek()),
      supabase.from('rooms').select('*')
    ]);

    // Calculate stats
    const monthRevenue = (monthPaymentsRes.data ?? []).reduce((sum, p) => sum + p.amount, 0);
    const lastMonthRevenue = (lastMonthPaymentsRes.data ?? []).reduce((sum, p) => sum + p.amount, 0);

    setStats({
      totalStudents: studentsRes.count ?? 0,
      totalCourses: coursesRes.count ?? 0,
      todayAttendance: todayAttendanceRes.data?.length ?? 0,
      todayPresent: todayAttendanceRes.data?.filter(r => r.present).length ?? 0,
      monthRevenue,
      lastMonthRevenue,
      totalPayments: totalPaymentsRes.count ?? 0,
      newStudentsThisMonth: newStudentsRes.data?.length ?? 0,
    });

    // Course stats
    const courseMap = new Map<string, { name: string; count: number }>();
    for (const sc of courseStatsRes.data ?? []) {
      const c = sc.courses as unknown as { name: string } | null;
      if (!c) continue;
      const existing = courseMap.get(sc.course_id);
      if (existing) {
        existing.count++;
      } else {
        courseMap.set(sc.course_id, { name: c.name, count: 1 });
      }
    }
    const courseStatsArray = Array.from(courseMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map((cs, i) => ({
        course_name: cs.name,
        student_count: cs.count,
        color: COURSE_COLORS[i % COURSE_COLORS.length]
      }));
    setCourseStats(courseStatsArray);

    // Weekly attendance
    const weekMap = new Map<string, { present: number; absent: number }>();
    for (const a of weekAttendanceRes.data ?? []) {
      const dayName = new Date(a.date).toLocaleDateString('uz-UZ', { weekday: 'short' });
      const existing = weekMap.get(dayName) || { present: 0, absent: 0 };
      if (a.present) existing.present++;
      else existing.absent++;
      weekMap.set(dayName, existing);
    }
    const weekDays = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];
    setWeeklyAttendance(
      weekDays.map(day => ({
        day,
        present: weekMap.get(day)?.present || 0,
        absent: weekMap.get(day)?.absent || 0
      }))
    );

    // Monthly revenue
    const revenueMap = new Map<string, number>();
    for (const p of monthlyPaymentsRes.data ?? []) {
      const existing = revenueMap.get(p.month) || 0;
      revenueMap.set(p.month, existing + p.amount);
    }
    setMonthlyRevenue(
      Array.from(revenueMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-6)
        .map(([month, revenue]) => ({
          month: formatMonthShort(month),
          revenue
        }))
    );

    // Recent activities
    const activities: RecentActivity[] = [];
    for (const p of recentPaymentsRes.data ?? []) {
      const student = (p.students as unknown as { full_name: string })?.full_name || 'Noma\'lum';
      activities.push({
        id: p.id,
        type: 'payment',
        title: `${student} to'lov qildi`,
        description: `${p.amount.toLocaleString()} so'm - ${(p.courses as unknown as { name: string })?.name || ''}`,
        time: formatTimeAgo(new Date(p.created_at))
      });
    }
    for (const s of recentStudentsRes.data ?? []) {
      activities.push({
        id: s.full_name + s.created_at,
        type: 'student',
        title: `${s.full_name} ro'yxatdan o'tdi`,
        description: 'Yangi o\'quvchi',
        time: formatTimeAgo(new Date(s.created_at))
      });
    }
    setRecentActivities(activities.sort((a, b) => a.time.localeCompare(b.time)).slice(0, 6));

    // Today's classes
    const roomsMap = new Map((roomsRes.data ?? []).map(r => [r.id, r.name]));
    setTodayClasses(
      (scheduleRes.data ?? [])
        .map(s => ({
          id: s.id,
          course_name: (s.courses as unknown as { name: string })?.name || 'Noma\'lum',
          room_name: (s.rooms as unknown as { name: string })?.name || 'Noma\'lum',
          start_time: s.start_time,
          end_time: s.end_time,
          teacher_name: s.teacher_name
        }))
        .sort((a, b) => a.start_time.localeCompare(b.start_time))
    );

    setLoading(false);
  };

  const getDateDaysAgo = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  const getDayOfWeek = (): number => {
    const day = new Date().getDay();
    return day === 0 ? 6 : day - 1;
  };

  const formatMonthShort = (month: string): string => {
    const [y, m] = month.split('-');
    const date = new Date(parseInt(y), parseInt(m) - 1);
    return date.toLocaleDateString('uz-UZ', { month: 'short' });
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Hozir';
    if (minutes < 60) return `${minutes} daqiqa oldin`;
    if (hours < 24) return `${hours} soat oldin`;
    return `${days} kun oldin`;
  };

  const attendanceRate = stats.todayAttendance > 0
    ? Math.round((stats.todayPresent / stats.todayAttendance) * 100)
    : 0;

  const revenueGrowth = stats.lastMonthRevenue > 0
    ? ((stats.monthRevenue - stats.lastMonthRevenue) / stats.lastMonthRevenue) * 100
    : 0;

  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue), 1);
  const maxWeeklyAttendance = Math.max(...weeklyAttendance.map(w => w.present + w.absent), 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Boshqaruv paneli</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/students" className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <UserPlus className="w-4 h-4" />O'quvchi
          </Link>
          <Link to="/payments" className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all">
            <CreditCard className="w-4 h-4" />To'lov
          </Link>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            {stats.newStudentsThisMonth > 0 && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
                +{stats.newStudentsThisMonth}
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalStudents}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Jami o'quvchilar</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalCourses}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Faol kurslar</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            {revenueGrowth !== 0 && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-0.5 ${revenueGrowth >= 0 ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30' : 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30'}`}>
                {revenueGrowth >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(revenueGrowth).toFixed(0)}%
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{(stats.monthRevenue / 1000000).toFixed(1)}M</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Oylik tushum</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-teal-50 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{attendanceRate}%</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Bugungi davomat</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Haftalik davomat</h3>
            <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" />Keldi</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-600" />Kelmadi</span>
            </div>
          </div>
          {weeklyAttendance.every(w => w.present === 0 && w.absent === 0) ? (
            <p className="text-slate-400 text-center py-12">Ma'lumot yo'q</p>
          ) : (
            <div className="flex items-end justify-between gap-2 h-48">
              {weeklyAttendance.map((w, i) => {
                const presentHeight = (w.present / maxWeeklyAttendance) * 100;
                const absentHeight = (w.absent / maxWeeklyAttendance) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex flex-col gap-1 h-40 justify-end">
                      {w.absent > 0 && <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-t transition-all duration-500" style={{ height: `${absentHeight}%` }} />}
                      {w.present > 0 && <div className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t transition-all duration-500" style={{ height: `${presentHeight}%` }} />}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{w.day}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Kurslar taqsimoti</h3>
          {courseStats.length === 0 ? (
            <p className="text-slate-400 text-center py-12">Ma'lumot yo'q</p>
          ) : (
            <>
              <div className="relative w-32 h-32 mx-auto mb-6">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  {(() => {
                    const total = courseStats.reduce((sum, c) => sum + c.student_count, 0);
                    let offset = 0;
                    return courseStats.map((c, i) => {
                      const dash = (c.student_count / total) * 314;
                      const el = (<circle key={i} cx="60" cy="60" r="50" fill="none" stroke={c.color} strokeWidth="20" strokeDasharray={`${dash} 314`} strokeDashoffset={-offset} className="transition-all duration-700" />);
                      offset += dash;
                      return el;
                    });
                  })()}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-xl font-bold text-slate-900 dark:text-white">{stats.totalStudents}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">jami</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {courseStats.slice(0, 4).map((c) => (
                  <div key={c.course_name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                      <span className="text-slate-600 dark:text-slate-300 truncate max-w-[100px]">{c.course_name}</span>
                    </span>
                    <span className="font-medium text-slate-900 dark:text-white">{c.student_count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Oylik tushum</h3>
          {monthlyRevenue.length === 0 ? (
            <p className="text-slate-400 text-center py-12">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-3">
              {monthlyRevenue.map((m, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{m.month}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{m.revenue.toLocaleString('uz-UZ')} so'm</span>
                  </div>
                  <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-700" style={{ width: `${(m.revenue / maxRevenue) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Bugungi darslar</h3>
            <Link to="/schedule" className="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-medium">Barchasi</Link>
          </div>
          {todayClasses.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-10 h-10 text-slate-200 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">Bugun dars yo'q</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayClasses.slice(0, 5).map((c, i) => (
                <div key={c.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-sm font-bold">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-700 dark:text-slate-200 text-sm truncate">{c.course_name}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{c.room_name}</span><span>•</span><span>{c.start_time.slice(0, 5)}-{c.end_time.slice(0, 5)}</span>
                    </div>
                  </div>
                  {c.teacher_name && <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[60px]">{c.teacher_name}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Third Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">So'nggi faollik</h3>
          {recentActivities.length === 0 ? (
            <p className="text-slate-400 text-center py-8">Faollik yo'q</p>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${a.type === 'payment' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : a.type === 'student' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'}`}>
                    {a.type === 'payment' ? <CreditCard className="w-4 h-4" /> : a.type === 'student' ? <UserPlus className="w-4 h-4" /> : <ClipboardCheck className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{a.title}</p>
                    <p className="text-xs text-slate-400">{a.description}</p>
                  </div>
                  <span className="text-xs text-slate-400 whitespace-nowrap">{a.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-900 dark:to-slate-950 rounded-2xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-6">Umumiy ko'rinish</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-slate-300 text-sm">To'lovlar soni</p>
              <p className="text-2xl font-bold mt-1">{stats.totalPayments}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-slate-300 text-sm">O'rtacha to'lov</p>
              <p className="text-2xl font-bold mt-1">{stats.totalPayments > 0 ? Math.round(stats.monthRevenue / Math.max(stats.totalPayments, 1) / 1000) : 0}K</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-slate-300 text-sm">Kelganlar</p>
              <p className="text-2xl font-bold mt-1 text-emerald-400">{stats.todayPresent}/{stats.todayAttendance}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-slate-300 text-sm">Yangi o'quvchilar</p>
              <p className="text-2xl font-bold mt-1 text-blue-400">+{stats.newStudentsThisMonth}</p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="relative w-20 h-20">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none" stroke="#10b981" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(attendanceRate / 100) * 314} 314`} className="transition-all duration-700" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold">{attendanceRate}%</span>
              </div>
            </div>
            <div>
              <p className="text-slate-300 text-sm">Bugungi davomat</p>
              <p className="text-white font-semibold mt-1">
                {stats.todayPresent} ta o'quvchi keldi
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
