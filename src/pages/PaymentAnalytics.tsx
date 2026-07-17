import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Course } from '../types';
import { TrendingUp, DollarSign, Users, Calendar, ArrowUp, ArrowDown } from 'lucide-react';

interface PaymentWithDetails {
  id: string;
  amount: number;
  payment_date: string;
  month: string;
  student_id: string;
  course_id: string;
  students: { full_name: string } | null;
  courses: { name: string } | null;
}

interface MonthlyData { month: string; total: number; count: number; }
interface CourseStats { course_id: string; course_name: string; total: number; count: number; students_count: number; paid_students: number; }

export default function PaymentAnalytics() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [courseStats, setCourseStats] = useState<CourseStats[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [currentMonthTotal, setCurrentMonthTotal] = useState(0);
  const [lastMonthTotal, setLastMonthTotal] = useState(0);
  const [growth, setGrowth] = useState(0);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: paymentData } = await supabase.from('payments').select('*, students(full_name), courses(name)').order('payment_date', { ascending: false });
    const { data: courseData } = await supabase.from('courses').select('*');
    const { data: scData } = await supabase.from('student_courses').select('course_id, students(id)');

    setPayments(paymentData ?? []);
    setCourses(courseData ?? []);

    const total = (paymentData ?? []).reduce((sum, p) => sum + p.amount, 0);
    setTotalAmount(total);

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const lastMonth = now.getMonth() === 0 ? `${now.getFullYear() - 1}-12` : `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`;

    const currentTotal = (paymentData ?? []).filter(p => p.month === currentMonth).reduce((sum, p) => sum + p.amount, 0);
    const lastTotal = (paymentData ?? []).filter(p => p.month === lastMonth).reduce((sum, p) => sum + p.amount, 0);
    setCurrentMonthTotal(currentTotal);
    setLastMonthTotal(lastTotal);
    if (lastTotal > 0) setGrowth(((currentTotal - lastTotal) / lastTotal) * 100);

    const monthlyMap = new Map<string, { total: number; count: number }>();
    for (const p of paymentData ?? []) {
      const existing = monthlyMap.get(p.month) || { total: 0, count: 0 };
      monthlyMap.set(p.month, { total: existing.total + p.amount, count: existing.count + 1 });
    }
    setMonthlyData(Array.from(monthlyMap.entries()).map(([month, data]) => ({ month, ...data })).sort((a, b) => a.month.localeCompare(b.month)));

    const courseIdToName = new Map((courseData ?? []).map(c => [c.id, c.name]));
    const courseStudentCounts = new Map<string, number>();
    for (const sc of scData ?? []) courseStudentCounts.set(sc.course_id, (courseStudentCounts.get(sc.course_id) || 0) + 1);

    const coursePaymentMap = new Map<string, { total: number; count: number; paidStudents: Set<string> }>();
    for (const p of paymentData ?? []) {
      const existing = coursePaymentMap.get(p.course_id) || { total: 0, count: 0, paidStudents: new Set() };
      existing.total += p.amount;
      existing.count += 1;
      existing.paidStudents.add(p.student_id);
      coursePaymentMap.set(p.course_id, existing);
    }

    const stats: CourseStats[] = [];
    for (const [courseId, data] of coursePaymentMap.entries()) {
      stats.push({ course_id: courseId, course_name: courseIdToName.get(courseId) || 'Noma\'lum', total: data.total, count: data.count, students_count: courseStudentCounts.get(courseId) || 0, paid_students: data.paidStudents.size });
    }
    stats.sort((a, b) => b.total - a.total);
    setCourseStats(stats);
    setLoading(false);
  };

  const formatMoney = (amount: number) => new Intl.NumberFormat('uz-UZ').format(amount) + " so'm";
  const formatMonth = (monthStr: string) => {
    const [year, monthNum] = monthStr.split('-');
    return new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('uz-UZ', { month: 'short', year: 'numeric' });
  };

  const maxMonthlyTotal = Math.max(...monthlyData.map(m => m.total), 1);
  const maxCourseTotal = Math.max(...courseStats.map(c => c.total), 1);

  const studentPayments = new Map<string, { name: string; total: number }>();
  for (const p of payments) {
    const name = p.students?.full_name || 'Noma\'lum';
    const existing = studentPayments.get(p.student_id) || { name, total: 0 };
    existing.total += p.amount;
    studentPayments.set(p.student_id, existing);
  }
  const topStudents = Array.from(studentPayments.entries()).map(([id, data]) => ({ id, ...data })).sort((a, b) => b.total - a.total).slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">To'lovlar analitikasi</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">To'lovlar bo'yicha batafsil hisobot</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Jami tushum</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{formatMoney(totalAmount)}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            {growth >= 0 ? (
              <div className="flex items-center gap-1 text-emerald-500 text-xs font-medium">
                <ArrowUp className="w-3 h-3" />{growth.toFixed(1)}%
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-500 text-xs font-medium">
                <ArrowDown className="w-3 h-3" />{Math.abs(growth).toFixed(1)}%
              </div>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Bu oy</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{formatMoney(currentMonthTotal)}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">O'tgan oy</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{formatMoney(lastMonthTotal)}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Jami to'lovlar</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{payments.length} ta</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Oylik dinamika</h3>
          {monthlyData.length === 0 ? (
            <p className="text-slate-400 text-center py-8">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-3">
              {monthlyData.slice(-6).map((m) => (
                <div key={m.month}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600 dark:text-slate-300">{formatMonth(m.month)}</span>
                    <span className="font-medium text-slate-900 dark:text-white">{formatMoney(m.total)}</span>
                  </div>
                  <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500" style={{ width: `${(m.total / maxMonthlyTotal) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Eng ko'p to'lagan o'quvchilar</h3>
          {topStudents.length === 0 ? (
            <p className="text-slate-400 text-center py-8">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-3">
              {topStudents.map((s, i) => (
                <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' : i === 1 ? 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300' : i === 2 ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{s.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatMoney(s.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Kurslar bo'yicha hisobot</h3>
        {courseStats.length === 0 ? (
          <p className="text-slate-400 text-center py-8">Ma'lumot yo'q</p>
        ) : (
          <div className="space-y-4">
            {courseStats.map((c) => (
              <div key={c.course_id} className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-900 dark:text-white">{c.course_name}</span>
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatMoney(c.total)}</span>
                  </div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500" style={{ width: `${(c.total / maxCourseTotal) * 100}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 sm:w-56 justify-end">
                  <span>{c.count} to'lov</span>
                  <span className={c.students_count > 0 && c.paid_students < c.students_count ? 'text-amber-500 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}>
                    {c.paid_students}/{c.students_count} o'quvchi
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
          <p className="text-emerald-100 text-sm">O'rtacha to'lov</p>
          <p className="text-2xl font-bold mt-1">{payments.length > 0 ? formatMoney(Math.round(totalAmount / payments.length)) : '0 so\'m'}</p>
          <p className="text-emerald-200 text-xs mt-2">bitta to'lov uchun</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white">
          <p className="text-blue-100 text-sm">Yig'im ko'rsatkichi</p>
          <p className="text-2xl font-bold mt-1">
            {(() => {
              const totalStudents = courseStats.reduce((sum, c) => sum + c.students_count, 0);
              const paidStudents = new Set(payments.map(p => p.student_id)).size;
              return totalStudents > 0 ? Math.round((paidStudents / totalStudents) * 100) : 0;
            })()}%
          </p>
          <p className="text-blue-200 text-xs mt-2">o'quvchilar to'lagan</p>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white">
          <p className="text-amber-100 text-sm">Faol oylar</p>
          <p className="text-2xl font-bold mt-1">{monthlyData.length}</p>
          <p className="text-amber-200 text-xs mt-2">to'lov qayd etilgan</p>
        </div>
      </div>
    </div>
  );
}
