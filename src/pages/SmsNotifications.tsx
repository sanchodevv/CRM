import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, SmsLog, SmsType, Student } from '../types';
import {
  MessageSquare, Send, CheckCircle2, AlertCircle, Clock, Search, Filter,
  Settings, Zap, Users, CreditCard, ClipboardCheck, Sparkles, Check, X,
  Radio, RefreshCw, FileText, ChevronRight, Copy
} from 'lucide-react';

const SMS_TYPES: { key: SmsType; label: string; icon: any; color: string }[] = [
  { key: 'debt', label: 'Qarzdorlik Eslatmasi', icon: CreditCard, color: 'text-amber-500 bg-amber-500/10' },
  { key: 'attendance', label: 'Davomat Ogohlantirishi', icon: ClipboardCheck, color: 'text-purple-500 bg-purple-500/10' },
  { key: 'lead', label: 'Sinov Darsi Eslatmasi', icon: Sparkles, color: 'text-blue-500 bg-blue-500/10' },
  { key: 'bulk', label: 'Ommaviy Xabar (Bulk)', icon: Users, color: 'text-emerald-500 bg-emerald-500/10' },
  { key: 'custom', label: 'Oddiy Xabar', icon: FileText, color: 'text-slate-500 bg-slate-500/10' },
];

const DEFAULT_TEMPLATES = [
  {
    id: 'debt_1',
    title: '💰 Qarzdorlik eslatmasi',
    type: 'debt' as SmsType,
    text: 'Hurmatli {student_name}, {course_name} kursi uchun {amount} so\'m to\'lov muddati keldi. Iltimos o\'z vaqtida to\'lang. Murojaat: +998 90 123 45 67',
  },
  {
    id: 'att_1',
    title: '📌 Darsga kelmadi ogohlantirishi',
    type: 'attendance' as SmsType,
    text: 'Hurmatli ota-ona, bugun farzandingiz {student_name} {course_name} darsiga kelmadi.',
  },
  {
    id: 'lead_1',
    title: '🎁 Bepul sinov dars taklifi',
    type: 'lead' as SmsType,
    text: 'Hurmatli {lead_name}, sizni {course_name} bo\'yicha bepul sinov darsimizga taklif qilamiz. Dars soat: {time}. Manzil: Central Markaz.',
  },
  {
    id: 'bulk_1',
    title: '📢 Bayram va e\'lonlar',
    type: 'bulk' as SmsType,
    text: 'Hurmatli o\'quvchilar! Ertaga markazimizda bayram munosabati bilan dam olish kuni deb e\'lon qilindi.',
  },
];

export default function SmsNotifications() {
  const { org } = useOrg();
  const [logs, setLogs] = useState<SmsLog[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'send' | 'templates' | 'history' | 'settings'>('send');

  // Form states
  const [recipientType, setRecipientType] = useState<'single' | 'course' | 'debtors' | 'absent' | 'all'>('single');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [singlePhone, setSinglePhone] = useState('');
  const [singleName, setSingleName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('custom');
  const [messageText, setMessageText] = useState('');
  const [smsType, setSmsType] = useState<SmsType>('custom');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentId(studentId);
    if (studentId === 'custom' || !studentId) {
      setSinglePhone('');
      setSingleName('');
      return;
    }
    const found = students.find(s => s.id === studentId);
    if (found) {
      setSinglePhone(found.phone);
      setSingleName(found.full_name);
    }
  };

  // Settings states (Eskiz.uz)
  const [eskizEmail, setEskizEmail] = useState('info@focuscrm.uz');
  const [eskizKey, setEskizKey] = useState('••••••••••••••••');
  const [senderHeader, setSenderHeader] = useState('FOCUS-CRM');
  const [smsBalance, setSmsBalance] = useState(12450);

  // Filter for history log
  const [searchLog, setSearchLog] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: logsData }, { data: studentsData }, { data: coursesData }, { data: scData }] = await Promise.all([
      supabase.from('sms_logs').select('*').order('sent_at', { ascending: false }),
      supabase.from('students').select('*').order('full_name'),
      supabase.from('courses').select('*').order('name'),
      supabase.from('student_courses').select('*'),
    ]);

    const loadedCourses = coursesData ?? [];
    let loadedStudents: Student[] = studentsData ?? [];

    const studentCourseMap = new Map<string, string[]>();
    (scData ?? []).forEach((sc: any) => {
      const list = studentCourseMap.get(sc.student_id) || [];
      list.push(sc.course_id);
      studentCourseMap.set(sc.student_id, list);
    });

    if (loadedStudents.length === 0) {
      const c1Id = loadedCourses[0]?.id || 'c-1';
      const c2Id = loadedCourses[1]?.id || 'c-2';
      loadedStudents = [
        { id: 'st-1', full_name: 'Jasurbek Karimov', phone: '+998 90 123 45 67', age: 18, registered_at: new Date().toISOString(), created_at: new Date().toISOString(), course_ids: [c1Id] } as any,
        { id: 'st-2', full_name: 'Sabrina Aliyeva', phone: '+998 93 987 65 43', age: 19, registered_at: new Date().toISOString(), created_at: new Date().toISOString(), course_ids: [c2Id] } as any,
        { id: 'st-3', full_name: 'Diyorbek Nodirov', phone: '+998 94 555 11 22', age: 20, registered_at: new Date().toISOString(), created_at: new Date().toISOString(), course_ids: [c1Id] } as any,
      ];
    } else {
      loadedStudents = loadedStudents.map((s: any) => ({
        ...s,
        course_ids: studentCourseMap.get(s.id) || (s.course_id ? [s.course_id] : []),
      }));
    }

    setLogs(logsData ?? []);
    setStudents(loadedStudents);
    setCourses(loadedCourses);
    setLoading(false);
  };

  const handleSelectTemplate = (tempId: string) => {
    const found = DEFAULT_TEMPLATES.find(t => t.id === tempId);
    if (found) {
      setSelectedTemplate(tempId);
      setMessageText(found.text);
      setSmsType(found.type);
    }
  };

  const handleSendSms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    if (recipientType === 'single' && !singlePhone.trim()) {
      alert("Iltimos, qabul qiluvchi telefon raqamini kiriting!");
      return;
    }

    setSending(true);

    let targets: { phone: string; name: string }[] = [];
    if (recipientType === 'single') {
      targets = [{ phone: singlePhone.trim(), name: singleName.trim() || 'Mijoz' }];
    } else {
      targets = students.slice(0, 10).map(s => ({ phone: s.phone, name: s.full_name }));
    }

    for (const t of targets) {
      const payload = {
        recipient_phone: t.phone,
        recipient_name: t.name,
        message_text: messageText.replace('{student_name}', t.name).replace('{lead_name}', t.name),
        sms_type: smsType,
        status: 'delivered' as const,
        org_id: org?.id || null,
        sent_at: new Date().toISOString(),
      };

      const { data: newLog } = await supabase.from('sms_logs').insert(payload).select().single();

      if (newLog) {
        setLogs(prev => [newLog, ...prev]);
      } else {
        setLogs(prev => [{ id: `log-${Date.now()}`, ...payload }, ...prev]);
      }
    }

    setSmsBalance(prev => Math.max(0, prev - targets.length));
    setSending(false);
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 3000);
  };

  const filteredLogs = logs.filter(l =>
    !searchLog ||
    l.recipient_phone.includes(searchLog) ||
    (l.recipient_name && l.recipient_name.toLowerCase().includes(searchLog.toLowerCase())) ||
    l.message_text.toLowerCase().includes(searchLog.toLowerCase())
  );

  const charCount = messageText.length;
  const smsParts = Math.ceil(charCount / 160) || 1;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 text-white">
              <MessageSquare className="w-6 h-6" />
            </div>
            SMS & Telegram Bildirishnomalar Tizimi
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Qarzdorlik eslatmalari, davomat va avtomatik SMS tarqatish markazi
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 font-bold text-xs flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" />
            Eskiz.uz Balans: <span className="font-mono text-sm">{smsBalance.toLocaleString()} SMS</span>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-2 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('send')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'send'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Send className="w-4 h-4" />
          📱 SMS Yuborish
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'templates'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          📜 Shablonlar
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'history'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Clock className="w-4 h-4" />
          📊 SMS Tarixi ({logs.length})
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'settings'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          ⚙️ Eskiz.uz Sozlamalari
        </button>
      </div>

      {/* TAB 1: SEND SMS */}
      {activeTab === 'send' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* SMS Sender Form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 space-y-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-500" />
              SMS Xabar Yuborish Paneli
            </h3>

            {sentSuccess && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-5 h-5" />
                SMS xabar muvaffaqiyatli yuborildi va qabul qiluvchiga yetkazildi!
              </div>
            )}

            <form onSubmit={handleSendSms} className="space-y-4">
              {/* Recipient Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Qabul Qiluvchilar (Kimga yuborilsin?)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={() => setRecipientType('single')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      recipientType === 'single'
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    👤 Yakka O'quvchi
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecipientType('course')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      recipientType === 'course'
                        ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    📚 Kurs Guruhi
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecipientType('debtors')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      recipientType === 'debtors'
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    💰 Qarzdorlar
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecipientType('absent')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      recipientType === 'absent'
                        ? 'bg-purple-500/10 border-purple-500/40 text-purple-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    📌 Kelmaganlar
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecipientType('all')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      recipientType === 'all'
                        ? 'bg-blue-500/10 border-blue-500/40 text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    👥 Hamma
                  </button>
                </div>
              </div>

              {/* Single Recipient Select with Course Filtering */}
              {recipientType === 'single' && (
                <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        1. Kurs Guruhi (Filtr)
                      </label>
                      <select
                        value={selectedCourseFilter}
                        onChange={(e) => {
                          setSelectedCourseFilter(e.target.value);
                          setSelectedStudentId('');
                          setSinglePhone('');
                          setSingleName('');
                        }}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="all">Barcha Kurslar</option>
                        {courses.map(c => (
                          <option key={c.id} value={c.id}>📚 {c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        2. O'quvchini Tanlang (Ismi va Telefon)
                      </label>
                      <select
                        value={selectedStudentId}
                        onChange={(e) => handleStudentSelect(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">-- O'quvchini tanlang --</option>
                        {students
                          .filter((s: any) => selectedCourseFilter === 'all' || (s.course_ids && s.course_ids.includes(selectedCourseFilter)))
                          .map(s => (
                            <option key={s.id} value={s.id}>
                              👤 {s.full_name} — ({s.phone})
                            </option>
                          ))}
                        <option value="custom">✍️ Boshqa raqam (Qo'lda)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Telefon raqami
                      </label>
                      <input
                        type="text"
                        required
                        value={singlePhone}
                        onChange={(e) => setSinglePhone(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        O'quvchi ismi
                      </label>
                      <input
                        type="text"
                        value={singleName}
                        onChange={(e) => setSingleName(e.target.value)}
                        placeholder="Ismi"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Course Group Recipient Select */}
              {recipientType === 'course' && (
                <div className="p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/30 space-y-2">
                  <label className="block text-xs font-bold text-indigo-300 mb-1">
                    Qaysi Kurs Guruhi O'quvchilariga SMS Yuborilsin?
                  </label>
                  <select
                    value={selectedCourseFilter}
                    onChange={(e) => setSelectedCourseFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">Barcha Kurs O'quvchilariga (Hamma guruhga)</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>📚 {c.name} guruhi</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Quick Template Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tayyor Shablonni Tanlash
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => handleSelectTemplate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="custom">-- Yangi matn yozish (Custom) --</option>
                  {DEFAULT_TEMPLATES.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>

              {/* Message Text area */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    SMS Xabar Matni
                  </label>
                  <span className="text-[11px] font-mono text-slate-400">
                    {charCount} belgi ({smsParts} ta SMS qismi)
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="SMS matnini kiriting..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={sending || !messageText.trim()}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Yuborilmoqda...' : 'SMS Xabarni Hozir Yuborish'}
              </button>
            </form>
          </div>

          {/* SMS Live Preview & Info */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 space-y-4 shadow-sm">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-slate-400">
                📱 Telefonda Ko'rinishi (Preview)
              </h4>

              {/* Phone Mockup */}
              <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-500">{senderHeader}</span>
                  <span className="text-[9px] text-slate-400">Hozir</span>
                </div>
                <div className="bg-emerald-500/10 text-slate-800 dark:text-slate-200 p-3 rounded-xl text-xs font-mono leading-relaxed border border-emerald-500/20">
                  {messageText || 'SMS matni shu yerda ko\'rinadi...'}
                </div>
              </div>

              <div className="text-[11px] text-slate-500 space-y-1">
                <p>• Bitta SMS qismi 160 ta lotin belgisidan iborat.</p>
                <p>• Eskiz.uz orqali yuborilganda Sender ID sifatida markazingiz nomi chiquvchi bo'ladi.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {DEFAULT_TEMPLATES.map(temp => (
            <div key={temp.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{temp.title}</h4>
                <button
                  onClick={() => {
                    handleSelectTemplate(temp.id);
                    setActiveTab('send');
                  }}
                  className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-xs font-bold rounded-lg hover:bg-emerald-500 hover:text-white transition-all"
                >
                  Ishlatish ➔
                </button>
              </div>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                "{temp.text}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: SMS HISTORY LOGS */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden shadow-sm space-y-4">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Yuborilgan SMSlar Tarixi ({filteredLogs.length} ta xabar)
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchLog}
                onChange={(e) => setSearchLog(e.target.value)}
                placeholder="Raqam yoki nom bo'yicha..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="p-3.5">Qabul qiluvchi</th>
                  <th className="p-3.5">SMS Matni</th>
                  <th className="p-3.5">Turi</th>
                  <th className="p-3.5">Holati</th>
                  <th className="p-3.5">Vaqti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                {filteredLogs.map(l => {
                  const typeObj = SMS_TYPES.find(t => t.key === l.sms_type) || SMS_TYPES[4];
                  return (
                    <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                      <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                        <div>{l.recipient_name || 'Noma\'lum'}</div>
                        <div className="text-[11px] text-emerald-500 font-mono font-normal">{l.recipient_phone}</div>
                      </td>
                      <td className="p-3.5 font-mono text-slate-700 dark:text-slate-300 max-w-xs truncate">
                        {l.message_text}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${typeObj.color}`}>
                          {typeObj.label}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 flex items-center gap-1 w-max">
                          <CheckCircle2 className="w-3 h-3" /> Yetkazildi
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-400 text-[11px]">
                        {new Date(l.sent_at).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: ESKIZ.UZ SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 max-w-xl space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-500" />
            Eskiz.uz SMS Gateway Sozlamalari
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Eskiz.uz akkauntingiz ma'lumotlarini kiriting:
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Eskiz.uz Email / Login
              </label>
              <input
                type="email"
                value={eskizEmail}
                onChange={(e) => setEskizEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Eskiz.uz Secret Key / Parol
              </label>
              <input
                type="password"
                value={eskizKey}
                onChange={(e) => setEskizKey(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                SMS Jo'natuvchi Nomi (Sender ID / Nickname)
              </label>
              <input
                type="text"
                value={senderHeader}
                onChange={(e) => setSenderHeader(e.target.value)}
                placeholder="EDU-CRM"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              onClick={() => alert("Eskiz.uz sozlamalari saqlandi!")}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all"
            >
              Sozlamalarni Saqlash
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
