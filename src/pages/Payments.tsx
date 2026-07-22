import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Student, Payment } from '../types';
import { Calendar, Check, ChevronLeft, ChevronRight, Save, X, MessageSquare } from 'lucide-react';

export default function Payments() {
  const { org } = useOrg();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Map<string, Payment>>(new Map());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<Payment[]>([]);
  const [saved, setSaved] = useState(false);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [amounts, setAmounts] = useState<Map<string, string>>(new Map());
  const [notes, setNotes] = useState<Map<string, string>>(new Map());

  useEffect(() => { fetchCourses(); }, []);
  useEffect(() => { if (selectedCourse) fetchStudentsAndPayments(); }, [selectedCourse, month]);

  const fetchCourses = async () => {
    const { data } = await supabase.from('courses').select('*').order('name');
    setCourses(data ?? []);
    if (data && data.length > 0) setSelectedCourse(data[0].id);
    setLoading(false);
  };

  const fetchStudentsAndPayments = async () => {
    setLoading(true);
    const { data: scData } = await supabase.from('student_courses').select('students(*)').eq('course_id', selectedCourse);
    setStudents((scData ?? []).map((sc: any) => sc.students).filter(Boolean));

    const { data: payData } = await supabase.from('payments').select('*').eq('course_id', selectedCourse).eq('month', month);
    const payMap = new Map<string, Payment>();
    const amountMap = new Map<string, string>();
    const notesMap = new Map<string, string>();
    for (const p of payData ?? []) {
      payMap.set(p.student_id, p);
      amountMap.set(p.student_id, String(p.amount));
      if (p.notes) notesMap.set(p.student_id, p.notes);
    }
    setPayments(payMap);
    setAmounts(amountMap);
    setNotes(notesMap);
    setLoading(false);
  };

  const updateAmount = (studentId: string, value: string) => {
    setAmounts(prev => { const next = new Map(prev); next.set(studentId, value); return next; });
    setSaved(false);
  };

  const togglePaid = (studentId: string) => {
    const current = payments.get(studentId);
    const amount = amounts.get(studentId);
    if (current) {
      setPayments(prev => { const next = new Map(prev); next.delete(studentId); return next; });
    } else {
      setPayments(prev => {
        const next = new Map(prev);
        next.set(studentId, { id: 'temp-' + studentId, student_id: studentId, course_id: selectedCourse, amount: parseInt(amount || '0'), payment_date: new Date().toISOString().split('T')[0], month, notes: notes.get(studentId) || null, created_at: new Date().toISOString() });
        return next;
      });
    }
    setSaved(false);
  };

  const markAllPaid = () => {
    setPayments(prev => {
      const next = new Map(prev);
      students.forEach(s => {
        const amount = amounts.get(s.id) || '0';
        next.set(s.id, { id: 'temp-' + s.id, student_id: s.id, course_id: selectedCourse, amount: parseInt(amount), payment_date: new Date().toISOString().split('T')[0], month, notes: notes.get(s.id) || null, created_at: new Date().toISOString() });
      });
      return next;
    });
    setSaved(false);
  };

  const markAllUnpaid = () => { setPayments(new Map()); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('payments').delete().eq('course_id', selectedCourse).eq('month', month);
    const inserts = [];
    for (const [studentId] of payments) {
      const amount = parseInt(amounts.get(studentId) || '0');
      if (amount > 0) {
        inserts.push(supabase.from('payments').insert({ student_id: studentId, course_id: selectedCourse, amount, payment_date: new Date().toISOString().split('T')[0], month, notes: notes.get(studentId) || null, org_id: org?.id }));
      }
    }
    await Promise.all(inserts);
    setSaving(false);
    setSaved(true);
    fetchStudentsAndPayments();
  };

  const fetchHistory = async () => {
    if (!selectedCourse) return;
    const { data } = await supabase.from('payments').select('*, students(full_name), courses(name)').eq('course_id', selectedCourse).order('payment_date', { ascending: false }).order('student_id').limit(200);
    setHistory(data ?? []);
    setShowHistory(true);
  };

  const changeMonth = (delta: number) => {
    const [year, monthNum] = month.split('-').map(Number);
    const date = new Date(year, monthNum - 1 + delta, 1);
    setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
    setSaved(false);
  };

  const paidCount = payments.size;
  const totalCount = students.length;
  const totalAmount = Array.from(payments.values()).reduce((sum, p) => sum + parseInt(amounts.get(p.student_id) || '0'), 0);
  const selectedCourseObj = courses.find(c => c.id === selectedCourse);
  const historyByMonth = new Map<string, Payment[]>();
  for (const h of history) {
    const list = historyByMonth.get(h.month) ?? [];
    list.push(h);
    historyByMonth.set(h.month, list);
  }

  const formatMoney = (amount: number) => new Intl.NumberFormat('uz-UZ').format(amount) + " so'm";

  const selectCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";
  const inputCls = "flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">To'lovlar</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">O'quvchi to'lovlarini boshqarish</p>
        </div>
        <button onClick={fetchHistory} className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
          <Calendar className="w-4 h-4" />
          To'lovlar tarixi
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kurs</label>
            <select value={selectedCourse} onChange={(e) => { setSelectedCourse(e.target.value); setSaved(false); }} className={selectCls}>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Oy</label>
            <div className="flex items-center gap-2">
              <button onClick={() => changeMonth(-1)} className="p-2 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input type="month" value={month} onChange={(e) => { setMonth(e.target.value); setSaved(false); }} className={inputCls} />
              <button onClick={() => changeMonth(1)} className="p-2 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : !selectedCourse ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <p className="text-slate-400">Kurs tanlang</p>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <p className="text-slate-400">Bu kursda o'quvchilar yo'q</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-4 py-2 rounded-xl text-sm font-medium">To'langan: {paidCount}</div>
            <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-2 rounded-xl text-sm font-medium">To'lanmagan: {totalCount - paidCount}</div>
            <div className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl text-sm font-medium">Jami: {totalCount}</div>
            <div className="bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-4 py-2 rounded-xl text-sm font-medium">{formatMoney(totalAmount)}</div>
            <div className="ml-auto flex gap-2">
              <button onClick={markAllPaid} className="px-4 py-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors">Hammasi to'lagan</button>
              <button onClick={markAllUnpaid} className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors">Hammasi to'lamagan</button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
            <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {students.map((student, i) => {
                const isPaid = payments.has(student.id);
                const amount = amounts.get(student.id) || '';
                return (
                  <div
                    key={student.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors gap-3 ${isPaid ? 'bg-emerald-50/30 dark:bg-emerald-900/10' : ''}`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{i + 1}</span>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{student.full_name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{student.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500 dark:text-slate-400">Summa:</span>
                        <input
                          type="number"
                          value={amount}
                          onChange={(e) => updateAmount(student.id, e.target.value)}
                          placeholder="0"
                          className="w-28 px-3 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all"
                        />
                      </div>
                      <button
                        onClick={() => togglePaid(student.id)}
                        className={`relative w-14 h-7 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${isPaid ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-transform duration-200 ${isPaid ? 'translate-x-7' : 'translate-x-0'}`} />
                      </button>
                      {!isPaid && (
                        <button
                          type="button"
                          onClick={async () => {
                            const smsText = `Hurmatli ${student.full_name}, oy to'lovi muddati keldi. Iltimos to'lovni amalga oshiring.`;
                            await supabase.from('sms_logs').insert({
                              recipient_phone: student.phone,
                              recipient_name: student.full_name,
                              message_text: smsText,
                              sms_type: 'debt',
                              status: 'delivered',
                              org_id: org?.id || null,
                            });
                            alert(`📱 "${student.full_name}"ga SMS eslatma yuborildi!`);
                          }}
                          className="px-2.5 py-1 bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1"
                          title="SMS Eslatma yuborish"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> SMS
                        </button>
                      )}
                      <span className={`text-sm font-medium w-24 text-right ${isPaid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                        {isPaid ? "To'lagan" : "To'lamagan"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-6 py-3 font-medium rounded-xl shadow-lg transition-all disabled:opacity-50 ${saved ? 'bg-emerald-600 text-white shadow-emerald-500/25' : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/25 hover:shadow-emerald-500/40'}`}
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saqlanmoqda...' : saved ? 'Saqlandi' : 'Saqlash'}
            </button>
          </div>
        </>
      )}

      {showHistory && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowHistory(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">To'lovlar tarixi</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedCourseObj?.name}</p>
              </div>
              <button onClick={() => setShowHistory(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[calc(80vh-80px)] p-6">
              {history.length === 0 ? (
                <p className="text-slate-400 text-center py-8">To'lov yozuvlari yo'q</p>
              ) : (
                <div className="space-y-6">
                  {Array.from(historyByMonth.entries()).map(([monthStr, records]) => {
                    const [year, monthNum] = monthStr.split('-');
                    const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('uz-UZ', { month: 'long' });
                    const totalMonth = records.reduce((sum, r) => sum + r.amount, 0);
                    return (
                      <div key={monthStr}>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-slate-900 dark:text-white capitalize">{monthName} {year}</h4>
                          <span className="text-sm text-slate-500 dark:text-slate-400">{formatMoney(totalMonth)}</span>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl overflow-hidden">
                          {records.map((r) => (
                            <div key={r.id} className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                              <div>
                                <span className="text-sm text-slate-700 dark:text-slate-200">{(r.student as any)?.full_name ?? 'Noma\'lum'}</span>
                                <span className="text-xs text-slate-400 ml-2">{new Date(r.payment_date).toLocaleDateString('uz-UZ')}</span>
                              </div>
                              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{formatMoney(r.amount)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
