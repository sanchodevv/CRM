import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import {
  GraduationCap, Users, BookOpen, ClipboardCheck, CreditCard,
  Calendar, BarChart3, Check, ArrowRight, Star, Zap, Shield, Globe,
  Sparkles, MessageSquare, Award, UserCheck, UserPlus, Settings,
  Calculator, Flame, X
} from 'lucide-react';

const features = [
  { icon: Users, title: "O'quvchilar boshqaruvi", desc: "O'quvchilarni qo'shish, tahrirlash, guruhlarga biriktirish va ularning shaxsiy profillarini yuritish." },
  { icon: BookOpen, title: "Kurslar va guruhlar", desc: "Cheksiz miqdorda kurs va guruh yarating. Har bir kursga alohida o'quvchi va o'qituvchilarni biriktiring." },
  { icon: ClipboardCheck, title: "Davomat nazorati", desc: "Har kungi davomatni belgilang, dars qoldirganlarni aniqlang va statistikani kuzating." },
  { icon: CreditCard, title: "To'lovlar tizimi", desc: "Oylik to'lovlarni boshqaring, qarzdorliklarni kuzatib boring va to'lovlar tarixini yuriting." },
  { icon: Calendar, title: "Darslar jadvali", desc: "Xonalar, guruhlar va o'qituvchilar bandligiga qarab dars jadvalini to'qnashuvlarsiz tuzing." },
  { icon: BarChart3, title: "Analitika va hisobotlar", desc: "Kirim-chiqimlar, o'quvchi o'sishi va davomat tendensiyalari bo'yicha vizual grafiklar." },
  { icon: UserCheck, title: "O'qituvchilar & Maoshlar", desc: "Ustozlar davomati va dars o'tishlariga qarab maoshlarini avtomatik hisoblash va maosh to'lash tizimi." },
  { icon: UserPlus, title: "Lidlar va Zayavkalar (Sales)", desc: "Landing sahifa va Telegram botdan kelgan zayavkalarni ro'yxatga olish va kanban doskasi orqali sotuv oqimi." },
  { icon: Award, title: "Imtihonlar & Sertifikatlar", desc: "Guruhlar uchun oraliq va yakuniy testlarni o'tkazish, baholash va bitiruvchilarga sertifikatlar berish." },
  { icon: MessageSquare, title: "SMS Bildirishnomalar", desc: "Qarzdorlarga eslatmalar, davomat ogohlantirishlari va tabriknomalarni avtomatik SMS yuborish (Eskiz API)." },
  { icon: Shield, title: "Rollar va Ruxsatlar", desc: "Admin, Menejer, Kassir va O'qituvchi rollari uchun maxsus cheklovlar va ruxsatnomalar matritsasi." },
  { icon: Settings, title: "Tizim Sozlamalari", desc: "Markaz filiallarini sozlash, xonalar ro'yxatini shakllantirish va umumiy tizim konfiguratsiyasi." }
];

const testimonials = [
  {
    name: "Jasur Karimov",
    role: "Bright Academy direktori",
    text: "CRM tizimini ishga tushirganimizdan keyin davomat nazorati va to'lov boshqaruvi 3 barobar osonlashdi. Vaqtimiz iqtisod bo'ldi!",
    avatar: "J",
  },
  {
    name: "Nilufar Rashidova",
    role: "EduStar markazi rahbari",
    text: "Ilgari Excel'da hamma narsani qo'lda kiritardim. Endi bir marta kiritib qo'yaman, tizim hamma hisobni o'zi yuritadi.",
    avatar: "N",
  },
];

export default function Landing() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [dbStats, setDbStats] = useState({ orgs: 0, students: 0 });
  const [basicPrice] = useState(() => localStorage.getItem('saas_basic_price') || '300,000 UZS');
  const [proPrice] = useState(() => localStorage.getItem('saas_pro_price') || '800,000 UZS');

  // Interactive Calculator State
  const [calcStudents, setCalcStudents] = useState(250);

  // Active Live Mockup Tab
  const [mockTab, setMockTab] = useState<'dashboard' | 'leads' | 'sms'>('dashboard');

  // Lead Submission Form state
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadCourse, setLeadCourse] = useState('Ingliz tili (IELTS)');
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  // Feedback states
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackRole, setFeedbackRole] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const handlePublicLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadPhone) return;
    setSubmittingLead(true);

    await supabase.from('saas_consultations').insert({
      name: leadName.trim(),
      phone: leadPhone.trim(),
      status: 'new',
    });

    setSubmittingLead(false);
    setLeadSubmitted(true);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackName || !feedbackText) return;
    setSubmittingFeedback(true);
    const { error } = await supabase.from('public_feedback').insert({
      name: feedbackName.trim(),
      role: feedbackRole.trim(),
      text: feedbackText.trim(),
      rating: feedbackRating
    });
    setSubmittingFeedback(false);
    if (!error) {
      setFeedbackSuccess(true);
      // Refresh feedbacks
      const { data } = await supabase.from('public_feedback').select('*').order('created_at', { ascending: false });
      if (data) setFeedbacks(data);
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackSuccess(false);
        setFeedbackName('');
        setFeedbackRole('');
        setFeedbackText('');
        setFeedbackRating(5);
      }, 3000);
    }
  };

  useEffect(() => {
    if (session) {
      navigate('/app', { replace: true });
    }
  }, [session, navigate]);

  useEffect(() => {
    async function fetchStatsAndFeedbacks() {
      try {
        const { data, error } = await supabase.rpc('get_public_stats');
        if (!error && data) {
          setDbStats({
            orgs: data.orgs_count || 0,
            students: data.students_count || 0,
          });
        } else {
          const { count: orgCount } = await supabase.from('organizations').select('*', { count: 'exact', head: true });
          const { count: studCount } = await supabase.from('students').select('*', { count: 'exact', head: true });
          setDbStats({
            orgs: orgCount || 0,
            students: studCount || 0,
          });
        }

        // Fetch feedbacks
        const { data: fbData } = await supabase.from('public_feedback').select('*').order('created_at', { ascending: false });
        if (fbData && fbData.length > 0) {
          setFeedbacks(fbData);
        }
      } catch (err) {
        console.error('Fetch error:', err);
      }
    }
    fetchStatsAndFeedbacks();
  }, []);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.08,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => observer.observe(el));

    return () => {
      revealElements.forEach((el) => observer.unobserve(el));
    };
  }, [feedbacks, dbStats]);

  const stats = [
    { value: `${dbStats.orgs} ta`, label: "Faol o'quv markazlari" },
    { value: `${dbStats.students} ta`, label: "Tizimdagi o'quvchilar" },
    { value: '99.9%', label: "Tizim barqarorligi" },
    { value: '4.9 ★', label: "Foydalanuvchilar bahosi" },
  ];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Calculator Logic
  const calcSavingsTime = Math.round(calcStudents * 0.15); // average 9 minutes saved per student per month
  const calcSavingsMoney = (calcStudents * 7500).toLocaleString(); // average 7500 sum saved per student on manual errors

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-x-hidden selection:bg-emerald-500 selection:text-slate-950 font-sans">
      <style>{`
        .reveal {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: transform, opacity;
        }
        .reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }
        .delay-100 { transition-delay: 100ms; }
        .delay-200 { transition-delay: 200ms; }
        .delay-300 { transition-delay: 300ms; }
        .delay-450 { transition-delay: 450ms; }
      `}</style>
      
      {/* Ambient background glow effects */}
      <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse pointer-events-none" />
      <div className="absolute top-[40%] left-[-100px] w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-100px] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-slate-950/75 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-white text-xl tracking-tight">FocusCRM</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
              <button onClick={() => scrollToSection('features')} className="hover:text-emerald-400 transition-colors">Imkoniyatlar</button>
              <button onClick={() => scrollToSection('how-it-works')} className="hover:text-emerald-400 transition-colors">Qanday ishlaydi?</button>
              <button onClick={() => scrollToSection('calculator')} className="hover:text-emerald-400 transition-colors">Kalkulyator</button>
              <button onClick={() => scrollToSection('pricing')} className="hover:text-emerald-400 transition-colors">Narxlar</button>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-bold text-slate-300 hover:text-white transition-colors">
                Kirish
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 text-sm font-black rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Bepul Boshlash
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto mb-16 reveal">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-505/20 mb-8 uppercase tracking-widest animate-bounce">
              <Zap className="w-3.5 h-3.5" />
              O'quv markazlari uchun eng ilg'or tizim
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7.5xl font-black leading-[1.1] tracking-tight mb-8 text-white">
              O'quv Markazi Boshqaruvini <br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
                Kosmik Darajaga
              </span>
              {' '}Olib Chiqing!
            </h1>

            <p className="text-lg sm:text-xl text-slate-450 leading-relaxed mb-10 max-w-3xl mx-auto font-medium">
              O'quvchilar, dars jadvali, davomat, qarzdorliklar, ustozlar maoshi va avtomatik SMS bildirishnomalar bitta oson va chiroyli tizimda!
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black rounded-2xl shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:scale-[1.02] transition-all text-lg group"
              >
                <Sparkles className="w-5 h-5" />
                Tizimni Boshlash 🚀
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl shadow-lg hover:bg-white/10 transition-all text-lg group"
              >
                Tizimga Kirish
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <p className="text-xs text-slate-500 mt-6 tracking-wide">
              * Shoshiling: faollashtirish Super-Admin tomonidan 5 daqiqa ichida amalga oshiriladi.
            </p>
          </div>

          {/* Interactive Live Preview Mockup */}
          <div className="relative max-w-5xl mx-auto reveal delay-100">
            {/* Ambient behind-mockup glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-3xl blur-2xl -z-10" />

            <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              {/* Fake browser bar */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 bg-slate-950/60">
                <div className="flex gap-2">
                  <div className="w-3.5 h-3.5 rounded-full bg-red-500/80" />
                  <div className="w-3.5 h-3.5 rounded-full bg-yellow-500/80" />
                  <div className="w-3.5 h-3.5 rounded-full bg-green-500/80" />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-lg py-1 px-8 text-xs font-mono text-slate-450 tracking-wider">
                  focuscrm.uz/app/dashboard
                </div>
                <div className="w-12" />
              </div>

              {/* Interactive Mockup Tabs */}
              <div className="flex border-b border-white/5 bg-slate-905/40 text-xs font-bold">
                <button
                  onClick={() => setMockTab('dashboard')}
                  className={`flex-1 py-3.5 text-center transition-all border-b-2 ${mockTab === 'dashboard' ? 'text-emerald-400 border-emerald-500 bg-white/5' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                  📊 Asosiy Dashboard
                </button>
                <button
                  onClick={() => setMockTab('leads')}
                  className={`flex-1 py-3.5 text-center transition-all border-b-2 ${mockTab === 'leads' ? 'text-emerald-400 border-emerald-500 bg-white/5' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                  📥 Sotuv Voronkasi (Lidlar)
                </button>
                <button
                  onClick={() => setMockTab('sms')}
                  className={`flex-1 py-3.5 text-center transition-all border-b-2 ${mockTab === 'sms' ? 'text-emerald-400 border-emerald-500 bg-white/5' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                  💬 Avtomatik SMS Xabarlar
                </button>
              </div>

              {/* Live Preview Tab Screen Content */}
              <div className="p-6">
                {mockTab === 'dashboard' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: "Faol o'quvchilar", value: "384 ta", color: "text-blue-400", change: "+18 bu hafta" },
                        { label: "Guruhlar", value: "18 ta", color: "text-emerald-400", change: "5 ta dars hozir" },
                        { label: "Oylik tushum", value: "28,450,000 UZS", color: "text-amber-400", change: "92% to'landi" },
                        { label: "O'rtacha davomat", value: "95.8%", color: "text-teal-400", change: "Alo darajada" },
                      ].map(card => (
                        <div key={card.label} className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-1">
                          <div className="text-xs font-semibold text-slate-450">{card.label}</div>
                          <div className={`text-xl font-black ${card.color}`}>{card.value}</div>
                          <div className="text-[10px] font-bold text-slate-500">{card.change}</div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                        <div className="text-xs font-bold text-slate-300 mb-3 flex items-center justify-between">
                          <span>Darslar Jadvali (Bugun)</span>
                          <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-md">Real Time</span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between p-2.5 bg-slate-950/40 rounded-xl border-l-4 border-emerald-500">
                            <div>
                              <span className="font-bold text-white">General English B1</span>
                              <p className="text-[10px] text-slate-400 mt-0.5">Ustoz: Sarvar Alimov</p>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-emerald-400">14:00 - 15:30</span>
                              <p className="text-[10px] text-slate-400 mt-0.5">Xona: London</p>
                            </div>
                          </div>
                          <div className="flex justify-between p-2.5 bg-slate-950/40 rounded-xl border-l-4 border-teal-500">
                            <div>
                              <span className="font-bold text-white">IELTS Rocket 7.5+</span>
                              <p className="text-[10px] text-slate-400 mt-0.5">Ustoz: Nilufar Rashidova</p>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-teal-400">16:00 - 17:30</span>
                              <p className="text-[10px] text-slate-400 mt-0.5">Xona: Boston</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                        <div className="text-xs font-bold text-slate-300 mb-3 flex items-center justify-between">
                          <span>To'lovlar Analitikasi</span>
                          <span className="text-[10px] text-slate-400">Iyul 2026</span>
                        </div>
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-slate-400">To'langan: 26,170,000 UZS</span>
                              <span className="text-emerald-400">92%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-2">
                              <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full" style={{ width: '92%' }} />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-slate-400">Qarzdorlik: 2,280,000 UZS</span>
                              <span className="text-red-400">8%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-2">
                              <div className="bg-red-500 h-full rounded-full" style={{ width: '8%' }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {mockTab === 'leads' && (
                  <div className="space-y-4">
                    <div className="text-xs font-bold text-slate-300 mb-2">Kanban Board: Yangi arizalar va zayavkalarni ro'yxatga olish</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        { title: "Yangi Kelganlar (3)", color: "border-blue-500", items: [{ name: "Ahror Alimov", phone: "+998 90 912...", course: "IELTS 7+" }, { name: "Shaxzoda Umarova", phone: "+998 93 114...", course: "Kids English" }] },
                        { title: "Aloqaga Chiqilgan (2)", color: "border-amber-500", items: [{ name: "Dilshod Jo'rayev", phone: "+998 94 456...", course: "SAT Math" }] },
                        { title: "Guruhga Qo'shildi (4)", color: "border-emerald-500", items: [{ name: "Kamola Solihova", phone: "+998 97 782...", course: "IELTS Rocket" }] }
                      ].map(column => (
                        <div key={column.title} className="bg-slate-950/45 p-3 rounded-2xl border-t-2 border-slate-800">
                          <div className="text-[11px] font-extrabold text-slate-355 mb-3">{column.title}</div>
                          <div className="space-y-2">
                            {column.items.map(item => (
                              <div key={item.name} className="p-3 bg-white/5 border border-white/5 rounded-xl text-[10px] space-y-1">
                                <div className="font-bold text-white">{item.name}</div>
                                <div className="text-slate-400">{item.phone}</div>
                                <div className="inline-block px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-emerald-400 mt-1">{item.course}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {mockTab === 'sms' && (
                  <div className="max-w-md mx-auto bg-slate-950/80 rounded-2xl p-4 border border-white/5 space-y-4">
                    <div className="text-xs font-bold text-slate-300 flex items-center justify-between pb-2 border-b border-white/5">
                      <span>SMS Gateway (Eskiz API)</span>
                      <span className="text-[10px] text-emerald-400 font-bold">Faol</span>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-slate-900 border border-white/5 p-3 rounded-2xl text-[11px] space-y-1.5 self-start mr-8">
                        <div className="text-[10px] font-bold text-slate-400">Yuboruvchi: FocusCRM</div>
                        <p className="text-white leading-relaxed">
                          "Hurmatli ota-ona! Farzandingiz Kamola Solihova bugun darsga kelmadi. Iltimos, sababini xabar qiling."
                        </p>
                        <div className="text-[9px] text-slate-500 text-right">Bugun, 14:15 · Avtomatik</div>
                      </div>

                      <div className="bg-slate-900 border border-emerald-500/10 p-3 rounded-2xl text-[11px] space-y-1.5 mr-8">
                        <div className="text-[10px] font-bold text-emerald-400">Yuboruvchi: FocusCRM</div>
                        <p className="text-white leading-relaxed">
                          "Hurmatli Anvar Jo'rayev! General English B1 kursi uchun to'lovingiz (300,000 so'm) qabul qilindi. Rahmat!"
                        </p>
                        <div className="text-[9px] text-slate-500 text-right">Bugun, 16:05 · Avtomatik</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-slate-900/40 border-y border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map(s => (
              <div key={s.label} className="text-center group">
                <div className="text-4xl sm:text-5xl font-black text-white mb-2 bg-gradient-to-r from-white to-slate-450 bg-clip-text text-transparent group-hover:from-emerald-400 group-hover:to-teal-505 transition-all duration-300">
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section (Qanday ishlaydi?) */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Tizim qanday ishga tushiriladi?
            </h2>
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
              Hech qanday qog'ozbozliksiz, 4 ta oson bosqichda CRM'dan foydalanishni boshlang:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 reveal delay-100">
            {[
              { num: "01", title: "Ro'yxatdan o'tish", desc: "Markazingiz nomi, login email va parolingizni kiritib oson ro'yxatdan o'ting." },
              { num: "02", title: "Obunani Tanlash", desc: "Asosiy yoki Pro tariflardan birini tanlang va uzcard/humo orqali to'lov qiling." },
              { num: "03", title: "Chek Yuklash", desc: "To'lov chekini yoki tranzaksiya ma'lumotlarini kiritib, tasdiqlashga yuboring." },
              { num: "04", title: "CRM Faollashishi", desc: "Super-Admin chekni 5 daqiqada tasdiqlaydi va tizim foydalanishga to'liq ochiladi!" },
            ].map((step, idx) => (
              <div key={step.num} className="bg-white/5 border border-white/5 hover:border-emerald-500/20 rounded-3xl p-6 relative group transition-all">
                <div className="text-5xl font-black text-emerald-500/20 group-hover:text-emerald-500/40 transition-colors mb-4">{step.num}</div>
                <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                {idx < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 text-slate-700 z-10 font-bold">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900/30 border-t border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Hamma narsa bir joyda</h2>
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
              O'quv markazingizni to'liq raqamlashtirish uchun barcha kerakli modullar jamlangan
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 reveal delay-100">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white/5 border border-white/5 hover:border-emerald-500/20 rounded-3xl p-6 hover:shadow-xl hover:shadow-emerald-500/5 transition-all hover:-translate-y-1 duration-300 group"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25 mb-5 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5.5 h-5.5 text-slate-950" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Savings Calculator */}
      <section id="calculator" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 relative z-10">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-slate-950 border border-emerald-500/20 rounded-3xl p-8 sm:p-12 relative overflow-hidden reveal">
          <div className="absolute top-[-100px] right-[-100px] w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-505/10 text-emerald-400 text-xs font-bold rounded-lg border border-emerald-505/20">
                <Calculator className="w-3.5 h-3.5" />
                Samaradorlik Kalkulyatori
              </div>
              <h2 className="text-3xl font-black text-white leading-tight">
                Tizim sizga qancha <br />
                foyda keltiradi?
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Markazingizdagi o'quvchilar sonini belgilang va tizim yordamida har oyda qancha ish vaqti va yo'qotiladigan mablag'larni tejashingizni hisoblang.
              </p>

              {/* Slider Input */}
              <div className="space-y-3 pt-4">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">O'quvchilar soni:</span>
                  <span className="text-emerald-400 text-sm">{calcStudents} ta o'quvchi</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="10"
                  value={calcStudents}
                  onChange={(e) => setCalcStudents(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                  <span>50 ta</span>
                  <span>500 ta</span>
                  <span>1000 ta</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-6 space-y-4">
              <div className="text-[10px] font-bold text-slate-455 uppercase tracking-widest text-center border-b border-white/5 pb-3">
                Kutilayotgan Oylik Iqtisodiyot:
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Tejaladigan ish vaqti:</span>
                  <p className="text-[10px] text-slate-505 mt-0.5">Avtomatlashtirish hisobiga</p>
                </div>
                <span className="text-xl font-black text-emerald-400">~ {calcSavingsTime} soat</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Tejaladigan yo'qotishlar:</span>
                  <p className="text-[10px] text-slate-505 mt-0.5">To'lovlar nazoratsizligi kamayishi</p>
                </div>
                <span className="text-xl font-black text-teal-400">~ {calcSavingsMoney} UZS</span>
              </div>

              <div className="p-3 bg-white/5 rounded-xl text-[10px] text-slate-400 leading-relaxed border border-white/5">
                💡 <strong>Tavsiya etiladigan tarif:</strong> {calcStudents > 300 ? "Pro Tarif (Cheksiz o'quvchilar)" : "Asosiy Tarif (300 o'quvchigacha)"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900/30 border-t border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Oddiy va shaffof narxlar</h2>
            <p className="text-base sm:text-lg text-slate-400">Hech qanday yashirin to'lovlarsiz tariflarimiz</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto reveal delay-100">
            
            {/* Basic Plan */}
            <div className="bg-white/5 border border-white/5 rounded-3xl p-8 flex flex-col justify-between hover:border-emerald-500/20 transition-all duration-300 relative group">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black text-white">Asosiy Tarif</h3>
                  <p className="text-xs text-slate-400 mt-1">Kichik va o'rta o'quv markazlar uchun</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-emerald-400">{basicPrice}</span>
                  <span className="text-xs text-slate-450 font-bold">/ oy</span>
                </div>
                <ul className="space-y-3.5 text-xs text-slate-300 border-t border-white/5 pt-6">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>300 tagacha faol o'quvchi</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Barcha asosiy modullar (Davomat, To'lov, Jadval)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>O'qituvchilar va maoshlar tizimi</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>SMS bildirishnomalar (Gateway)</span>
                  </li>
                </ul>
              </div>
              <Link
                to="/register?plan=basic"
                className="mt-8 block w-full text-center py-3.5 px-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                Asosiy tarifda boshlash
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-3xl p-8 flex flex-col justify-between shadow-xl shadow-emerald-500/5 relative group">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-955 text-[10px] font-black rounded-full uppercase tracking-wider shadow-lg">
                Tavsiya etiladi 🔥
              </span>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black text-white flex items-center gap-2">
                    Pro Tarif
                    <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                  </h3>
                  <p className="text-xs text-slate-450 mt-1">Katta va rivojlanayotgan o'quv markazlari uchun</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-emerald-400">{proPrice}</span>
                  <span className="text-xs text-slate-450 font-bold">/ 3 oy</span>
                </div>
                <ul className="space-y-3.5 text-xs text-slate-300 border-t border-white/5 pt-6">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="font-semibold text-white">Cheksiz o'quvchilar soni</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Lidlar va sotuv voronkasi (Kanban board)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Imtihonlar & Sertifikatlar generatori</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Ko'p filiallar bilan ishlash</span>
                  </li>
                </ul>
              </div>
              <Link
                to="/register?plan=pro"
                className="mt-8 block w-full text-center py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-slate-955 font-black text-xs uppercase tracking-wider transition-all"
              >
                PRO tarifda boshlash
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-16 max-w-4xl mx-auto reveal">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Foydalanuvchilar fikri</h2>
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-xs rounded-xl transition-all"
            >
              Fikr qoldirish ✍️
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto reveal delay-100">
            {(feedbacks.length > 0 ? feedbacks : testimonials).map((t) => (
              <div key={t.name || t.id} className="bg-white/5 border border-white/5 rounded-3xl p-8 space-y-6 hover:border-emerald-500/10 transition-all">
                <div className="flex gap-1">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 leading-relaxed text-sm italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-slate-955 font-black text-sm">
                    {(t.name || 'U')[0]}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{t.name}</div>
                    <div className="text-[11px] text-slate-455 font-medium">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-500/20 via-teal-605/10 to-slate-950 border-t border-white/5 relative z-10 text-center">
        <div className="max-w-4xl mx-auto space-y-8 reveal">
          <h2 className="text-4xl sm:text-5xl font-black text-white">
            Markazingizni hoziroq tizimga o'tkazing!
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
            Foydalanishni boshlash juda oson. Ro'yxatdan o'ting va 5 daqiqa ichida shaxsiy CRM'ga ega bo'ling.
          </p>
          <div className="flex justify-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black rounded-2xl shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all text-lg group"
            >
              Hoziroq Ro'yxatdan O'tish 🚀
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-10 text-slate-455 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-400" /> SSL xavfsizlik</span>
            <span className="flex items-center gap-1.5"><Globe className="w-4 h-4 text-emerald-400" /> Istalgan qurilmadan</span>
            <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-emerald-400" /> Tezkor faollashtirish</span>
          </div>
        </div>
      </section>

      {/* Public Lead Capture Footer Section */}
      <section className="py-16 bg-slate-900 border-t border-white/5 relative z-10 px-4">
        <div className="max-w-4xl mx-auto bg-slate-950/60 border border-white/5 p-8 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="text-lg font-black text-white mb-2">Konsultatsiya kerakmi?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Telefon raqamingiz va ismingizni qoldiring, mutaxassislarimiz sizga qo'ng'iroq qilib, tizimni bepul tushuntirib berishadi.
            </p>
          </div>

          <div>
            {leadSubmitted ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center space-y-2">
                <span className="text-emerald-400 text-sm font-bold flex items-center justify-center gap-2">
                  ✓ Arizangiz qabul qilindi!
                </span>
                <p className="text-[10px] text-slate-300">Tez orada siz bilan bog'lanamiz.</p>
              </div>
            ) : (
              <form onSubmit={handlePublicLeadSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Ismingiz"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Telefon raqamingiz"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingLead}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-955 font-extrabold rounded-xl text-xs uppercase"
                >
                  {submittingLead ? 'Yuborilmoqda...' : 'Qo\'ng\'iroq Buyurtma Qilish'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-slate-950 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-white">FocusCRM</span>
          </div>
          <p className="text-slate-550 text-xs">© 2026 FocusCRM. Barcha huquqlar himoyalangan.</p>
          <div className="flex gap-6 text-xs text-slate-455 font-bold">
            <Link to="/login" className="hover:text-white transition-colors">Tizimga kirish</Link>
            <span>·</span>
            <Link to="/super-admin" className="hover:text-white transition-colors">Super Admin</Link>
          </div>
        </div>
      </footer>

      {/* FEEDBACK MODAL */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-905 border border-white/10 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative text-center space-y-4">
            <button
              onClick={() => setShowFeedbackModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/25">
              <MessageSquare className="w-6 h-6 text-slate-950" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-white">Tizim haqida fikringiz</h3>
              <p className="text-xs text-slate-400">FocusCRM haqida samimiy fikr-mulohazalaringizni yozib qoldiring:</p>
            </div>

            {feedbackSuccess ? (
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center space-y-2">
                <span className="text-emerald-400 text-sm font-bold block">✓ Fikr yuborildi!</span>
                <p className="text-[10px] text-slate-300">Biz uchun bildirilgan fikringiz juda muhim.</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">Ism-sharifingiz</label>
                  <input
                    type="text"
                    required
                    value={feedbackName}
                    onChange={(e) => setFeedbackName(e.target.value)}
                    placeholder="Masalan: Sardor Alimov"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-455 uppercase tracking-wider mb-1">Lavozimingiz (ixtiyoriy)</label>
                  <input
                    type="text"
                    value={feedbackRole}
                    onChange={(e) => setFeedbackRole(e.target.value)}
                    placeholder="Masalan: Innova Center direktori"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">Baho bering</label>
                  <div className="flex gap-2 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFeedbackRating(star)}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 transition-all ${
                            star <= feedbackRating
                              ? 'text-amber-400 fill-amber-400 scale-110'
                              : 'text-slate-600 hover:text-amber-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1">Fikr-mulohazangiz</label>
                  <textarea
                    required
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Tizim sizga qanchalik yordam bergani haqida yozing..."
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black rounded-xl text-xs uppercase"
                >
                  {submittingFeedback ? 'Yuborilmoqda...' : 'Fikrni Yuborish 🚀'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
