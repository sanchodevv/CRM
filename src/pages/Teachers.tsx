import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Payment, SalaryType, Teacher, TeacherPayroll } from '../types';
import {
  Users, Plus, Pencil, Trash2, X, DollarSign, Calendar, Calculator,
  CheckCircle2, AlertCircle, ChevronLeft, ChevronRight, Phone, BookOpen,
  CreditCard, Search, Sparkles, TrendingUp, Wallet
} from 'lucide-react';

const SALARY_TYPES: { key: SalaryType; label: string; desc: string; icon: string }[] = [
  { key: 'percent', label: 'Tushumdan Foiz (%)', desc: 'To\'langan kurs to\'lovlaridan % foiz', icon: '📊' },
  { key: 'per_student', label: 'Har Bir O\'quvchiga (so\'m)', desc: 'Guruhdagi har bir o\'quvchi uchun', icon: '👤' },
  { key: 'fixed', label: 'Oylik Oklad (so\'m)', desc: 'Har oy kassa bo\'yicha sabit oklad', icon: '💼' },
];

export default function Teachers() {
  const { org } = useOrg();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [payrolls, setPayrolls] = useState<TeacherPayroll[]>([]);
  const [loading, setLoading] = useState(true);

  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [salaryType, setSalaryType] = useState<SalaryType>('percent');
  const [salaryValue, setSalaryValue] = useState<string>('40');

  // Salary Payout Modal
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedTeacherForPay, setSelectedTeacherForPay] = useState<Teacher | null>(null);
  const [calculatedSalaryAmount, setCalculatedSalaryAmount] = useState<number>(0);
  const [payAmount, setPayAmount] = useState<string>('');
  const [paymentType, setPaymentType] = useState<'cash' | 'card' | 'click'>('cash');
  const [payNotes, setPayNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [month]);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: teachersData }, { data: coursesData }, { data: paymentsData }, { data: payrollsData }] = await Promise.all([
      supabase.from('teachers').select('*').order('full_name'),
      supabase.from('courses').select('*').order('name'),
      supabase.from('payments').select('*').eq('month', month),
      supabase.from('teacher_payroll').select('*, teachers(*)').eq('month', month),
    ]);

    const loadedCourses = coursesData ?? [];
    let loadedTeachers: Teacher[] = teachersData ?? [];

    if (loadedTeachers.length === 0) {
      loadedTeachers = [
        {
          id: 't-1',
          full_name: 'Anvar Salimov',
          phone: '+998 90 111 22 33',
          subject: 'Ingliz tili (IELTS)',
          salary_type: 'percent',
          salary_value: 40,
          created_at: new Date().toISOString(),
        },
        {
          id: 't-2',
          full_name: 'Malika Rustamova',
          phone: '+998 93 444 55 66',
          subject: 'Frontend Web Dasturlash',
          salary_type: 'per_student',
          salary_value: 100000,
          created_at: new Date().toISOString(),
        },
        {
          id: 't-3',
          full_name: 'Sirojiddin Alimov',
          phone: '+998 94 777 88 99',
          subject: 'Matematika & Fizika',
          salary_type: 'fixed',
          salary_value: 4000000,
          created_at: new Date().toISOString(),
        }
      ];
    }

    let loadedPayrolls: TeacherPayroll[] = payrollsData ?? [];
    setTeachers(loadedTeachers);
    setCourses(loadedCourses);
    setPayments(paymentsData ?? []);
    setPayrolls(loadedPayrolls);
    setLoading(false);
  };

  const changeMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMonth(d.toISOString().slice(0, 7));
  };

  const openAddTeacherModal = () => {
    setEditingTeacher(null);
    setFullName('');
    setPhone('');
    setSubject('Ingliz tili');
    setSalaryType('percent');
    setSalaryValue('40');
    setShowTeacherModal(true);
  };

  const openEditTeacherModal = (t: Teacher) => {
    setEditingTeacher(t);
    setFullName(t.full_name);
    setPhone(t.phone);
    setSubject(t.subject || '');
    setSalaryType(t.salary_type);
    setSalaryValue(String(t.salary_value));
    setShowTeacherModal(true);
  };

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setSaving(true);

    const payload = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      subject: subject.trim() || null,
      salary_type: salaryType,
      salary_value: parseFloat(salaryValue) || 0,
      org_id: org?.id || null,
    };

    if (editingTeacher) {
      await supabase.from('teachers').update(payload).eq('id', editingTeacher.id);
    } else {
      const { data: newT } = await supabase.from('teachers').insert(payload).select().single();
      if (newT) {
        setTeachers(prev => [newT, ...prev]);
      } else {
        setTeachers(prev => [{ id: `t-${Date.now()}`, ...payload, created_at: new Date().toISOString() }, ...prev]);
      }
    }

    setSaving(false);
    setShowTeacherModal(false);
    fetchData();
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!confirm("Ushbu o'qituvchini o'chirmoqchimisiz?")) return;
    setTeachers(prev => prev.filter(t => t.id !== id));
    await supabase.from('teachers').delete().eq('id', id);
  };

  // AUTOMATIC SALARY CALCULATOR LOGIC PER TEACHER
  const calculateTeacherSalary = (teacher: Teacher): number => {
    if (teacher.salary_type === 'fixed') {
      return teacher.salary_value;
    }

    // Sum up payments from teacher's courses
    const teacherPayments = payments.filter(p => {
      const courseObj = courses.find(c => c.id === p.course_id);
      return courseObj && courseObj.name.toLowerCase().includes((teacher.subject || '').toLowerCase());
    });

    const totalCollected = teacherPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    if (teacher.salary_type === 'percent') {
      return (totalCollected * teacher.salary_value) / 100;
    }

    if (teacher.salary_type === 'per_student') {
      const activeStudentCount = new Set(teacherPayments.map(p => p.student_id)).size;
      return activeStudentCount * teacher.salary_value;
    }

    return 0;
  };

  const openPaySalaryModal = (teacher: Teacher) => {
    const earned = calculateTeacherSalary(teacher);
    const existingPayout = payrolls.find(p => p.teacher_id === teacher.id);
    const alreadyPaid = existingPayout ? existingPayout.paid_amount : 0;
    const remaining = Math.max(0, earned - alreadyPaid);

    setSelectedTeacherForPay(teacher);
    setCalculatedSalaryAmount(earned);
    setPayAmount(String(remaining > 0 ? remaining : earned));
    setPaymentType('cash');
    setPayNotes('');
    setShowPayModal(true);
  };

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherForPay) return;
    setSaving(true);

    const numericPaid = parseFloat(payAmount) || 0;
    const payload = {
      teacher_id: selectedTeacherForPay.id,
      month,
      calculated_salary: calculatedSalaryAmount,
      paid_amount: numericPaid,
      payment_type: paymentType,
      notes: payNotes.trim() || null,
      org_id: org?.id || null,
      paid_at: new Date().toISOString(),
    };

    const { data: newPay } = await supabase.from('teacher_payroll').insert(payload).select().single();
    if (newPay) {
      setPayrolls(prev => [newPay, ...prev.filter(p => p.teacher_id !== selectedTeacherForPay.id)]);
    } else {
      setPayrolls(prev => [{ id: `pr-${Date.now()}`, ...payload }, ...prev.filter(p => p.teacher_id !== selectedTeacherForPay.id)]);
    }

    setSaving(false);
    setShowPayModal(false);
    alert(`🎉 ${selectedTeacherForPay.full_name}ga ${formatMoney(numericPaid)} maosh berildi!`);
  };

  const formatMoney = (val: number) => new Intl.NumberFormat('uz-UZ').format(val) + " so'm";

  const filteredTeachers = teachers.filter(t =>
    !searchQuery ||
    t.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.phone.includes(searchQuery) ||
    (t.subject && t.subject.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Totals
  const totalCalculatedSalary = teachers.reduce((sum, t) => sum + calculateTeacherSalary(t), 0);
  const totalPaidSalary = payrolls.reduce((sum, p) => sum + (p.paid_amount || 0), 0);
  const remainingUnpaidSalary = Math.max(0, totalCalculatedSalary - totalPaidSalary);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 text-white">
              <Users className="w-6 h-6" />
            </div>
            O'qituvchilar va Maoshlar
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Ustozlar ro'yxati, guruhlar va avtomatik oylik maosh hisob-kitobi
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month selector */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1.5 rounded-xl">
            <button
              onClick={() => changeMonth(-1)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              onClick={() => changeMonth(1)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={openAddTeacherModal}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Yangi O'qituvchi Qo'shish
          </button>
        </div>
      </div>

      {/* Analytics Summary Cards for Selected Month */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Jami O'qituvchilar</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{teachers.length} ta</div>
          <div className="text-xs text-slate-500 mt-1">Markazda faoliyat yurituvchi ustozlar</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">Hisoblangan Maosh ({month})</div>
          <div className="text-xl sm:text-2xl font-black text-blue-400">{formatMoney(totalCalculatedSalary)}</div>
          <div className="text-xs text-slate-500 mt-1">Tushum va stavka bo'yicha maosh</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Berilgan Maoshlar</div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400">{formatMoney(totalPaidSalary)}</div>
          <div className="text-xs text-slate-500 mt-1">Kassadan to'langan jami pul</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">To'lanishi Kutilayotgan Qoldiq</div>
          <div className="text-xl sm:text-2xl font-black text-amber-400">{formatMoney(remainingUnpaidSalary)}</div>
          <div className="text-xs text-slate-500 mt-1">Berilishi kerak bo'lgan maosh qoldig'i</div>
        </div>
      </div>

      {/* Control & Search Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-4 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="O'qituvchi ismi, fan yoki telefon..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Teachers Roster & Payroll Cards */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400">O'qituvchilar topilmadi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTeachers.map(teacher => {
            const earnedSalary = calculateTeacherSalary(teacher);
            const payout = payrolls.find(p => p.teacher_id === teacher.id);
            const paidAmt = payout ? payout.paid_amount : 0;
            const isFullyPaid = paidAmt >= earnedSalary && earnedSalary > 0;
            const salaryTypeObj = SALARY_TYPES.find(st => st.key === teacher.salary_type) || SALARY_TYPES[0];

            return (
              <div
                key={teacher.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 space-y-4 shadow-sm relative group flex flex-col justify-between"
              >
                <div>
                  {/* Teacher Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center font-bold text-base border border-emerald-500/20">
                        {teacher.full_name[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                          {teacher.full_name}
                        </h3>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
                          📚 {teacher.subject || 'Fan belgilanmagan'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditTeacherModal(teacher)}
                        className="p-1 text-slate-400 hover:text-emerald-500 rounded"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTeacher(teacher.id)}
                        className="p-1 text-slate-400 hover:text-red-500 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Phone & Salary Rate badge */}
                  <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-700/60">
                    <a href={`tel:${teacher.phone}`} className="font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1 hover:underline">
                      <Phone className="w-3 h-3 text-slate-400" /> {teacher.phone}
                    </a>

                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                      {salaryTypeObj.icon} {teacher.salary_type === 'percent' ? `${teacher.salary_value}% foiz` : teacher.salary_type === 'per_student' ? `${teacher.salary_value.toLocaleString()} so'm/o'quvchi` : `${teacher.salary_value.toLocaleString()} so'm oklad`}
                    </span>
                  </div>

                  {/* Calculated Salary Box for Selected Month */}
                  <div className="mt-4 p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Ishlab topgan maoshi ({month}):</span>
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {formatMoney(earnedSalary)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">To'langan summa:</span>
                      <span className={`font-bold ${paidAmt > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {formatMoney(paidAmt)}
                      </span>
                    </div>

                    {earnedSalary > paidAmt && (
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/50 dark:border-slate-800">
                        <span className="text-amber-400 font-bold">To'lanishi kerak:</span>
                        <span className="font-extrabold text-amber-400">
                          {formatMoney(earnedSalary - paidAmt)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payout Action Button */}
                <div className="mt-4">
                  {isFullyPaid ? (
                    <div className="w-full py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Maosh Berildi ({month})
                    </div>
                  ) : (
                    <button
                      onClick={() => openPaySalaryModal(teacher)}
                      className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Wallet className="w-4 h-4" />
                      💸 Maosh Berish ({month})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Teacher Modal */}
      {showTeacherModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowTeacherModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {editingTeacher ? 'O\'qituvchini Tahrirlash' : 'Yangi O\'qituvchi Qo\'shish'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              O'qituvchi ma'lumotlari va maosh stavkasini belgilang:
            </p>

            <form onSubmit={handleSaveTeacher} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  O'qituvchi Ismi-Sharifi
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masalan: Ustoz Anvarov"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Telefon raqami
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dars Beradigan Fani / Yonalishi
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Masalan: Ingliz tili (IELTS)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Maosh Hisoblash Turi
                </label>
                <select
                  value={salaryType}
                  onChange={(e) => setSalaryType(e.target.value as SalaryType)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {SALARY_TYPES.map(st => (
                    <option key={st.key} value={st.key}>{st.icon} {st.label} — ({st.desc})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Stavka / Summa
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    value={salaryValue}
                    onChange={(e) => setSalaryValue(e.target.value)}
                    placeholder={salaryType === 'percent' ? '40' : '100000'}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {salaryType === 'percent' ? '%' : "so'm"}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTeacherModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving || !fullName || !phone}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Out Salary Modal */}
      {showPayModal && selectedTeacherForPay && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowPayModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              💸 Maosh Berish — {selectedTeacherForPay.full_name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Oylar kesimida maosh to'lovi ({month}):
            </p>

            <form onSubmit={handleSavePayout} className="space-y-4">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="text-xs text-slate-400">Jami hisoblangan maosh:</div>
                <div className="text-lg font-extrabold text-emerald-400">
                  {formatMoney(calculatedSalaryAmount)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  To'lanayotgan Summa (so'm)
                </label>
                <input
                  type="number"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Summa"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  To'lov Turi (Kassadan)
                </label>
                <select
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="cash">💵 Naqd pul</option>
                  <option value="card">💳 Plastic karta</option>
                  <option value="click">📲 Click / Payme</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Izoh / Eslatma
                </label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="Masalan: Iyul oyi uchun to'liq maosh berildi"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving || !payAmount}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  {saving ? 'Saqlanmoqda...' : 'To\'lovni Tasdiqlash 💸'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
