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

  useEffect(() => {
    fetchData();
  }, []);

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

    const scCourseMap = new Map<string, Set<string>>();
    for (const sc of scData ?? []) {
      if (!sc.course_id) continue;
      const set = scCourseMap.get(sc.course_id) || new Set();
      if (sc.students) set.add((sc.students as unknown as { id: string }).id);
      scCourseMap.set(sc.course_id, set);
    }

    const cStats: CourseStats[] = (courseData ?? []).map(c => {
      const cPayments = (paymentData ?? []).filter(p => p.course_id === c.id);
      const total = cPayments.reduce((sum, p) => sum + p.amount, 0);
      const paidStudents = new Set(cPayments.map(p => p.student_id)).size;
      const totalStudents = scCourseMap.get(c.id)?.size || 0;
      return {
        course_id: c.id,
        course_name: c.name,
        total,
        count: cPayments.length,
        students_count: totalStudents,
        paid_students: paidStudents,
      };
    });
    setCourseStats(cStats.sort((a, b) => b.total - a.total));

    setLoading(false);
  };

  const formatMonth = (m: string) => {
    const [y, month] = m.split('-');
    const d = new Date(parseInt(y), parseInt(month) - 1);
    return d.toLocaleDateString('uz-UZ', { month: 'long', year: 'numeric' });
  };

  const maxMonthlyTotal = Math.max(...monthlyData.map(m => m.total), 1);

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
        <p className="text-slate-500 dark:text-slate-400 mt-1">Moliyaviy ko'rsatkichlar va tahlillar</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mb-3">
            <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalAmount.toLocaleString('uz-UZ')} so'm</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Jami tushum</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            {growth !== 0 && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-0.5 ${growth >= 0 ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30' : 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30'}`}>
                {growth >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(growth).toFixed(0)}%
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{currentMonthTotal.toLocaleString('uz-UZ')} so'm</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Ushbu oy tushumi</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-3">
            <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{lastMonthTotal.toLocaleString('uz-UZ')} so'm</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">O'tgan oy tushumi</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center mb-3">
            <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{payments.length} ta</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Jami to'lovlar soni</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Oylar bo'yicha tushum dinamikasi</h3>
          {monthlyData.length === 0 ? (
            <p className="text-slate-400 text-center py-12">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-4">
              {monthlyData.map((m) => (
                <div key={m.month}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{formatMonth(m.month)}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{m.total.toLocaleString('uz-UZ')} so'm ({m.count} ta to'lov)</span>
                  </div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500" style={{ width: `${(m.total / maxMonthlyTotal) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Kurslar bo'yicha daromad</h3>
          {courseStats.length === 0 ? (
            <p className="text-slate-400 text-center py-12">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-4">
              {courseStats.map((c) => (
                <div key={c.course_id} className="p-3 bg-slate-50 dark:bg-slate-700/40 rounded-xl">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-slate-900 dark:text-white text-sm">{c.course_name}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{c.total.toLocaleString('uz-UZ')} so'm</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{c.count} ta to'lov</span>
                    <span>{c.paid_students} / {c.students_count} o'quvchi to'lagan</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
