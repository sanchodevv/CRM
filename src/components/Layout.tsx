import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useOrg } from "../hooks/useOrg";
import InstallPWA from "./InstallPWA";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  BarChart3,
  Calendar,
  Settings,
  MessageSquare,
  Award,
  Shield,
  LogOut,
  GraduationCap,
  Menu,
  Sun,
  Moon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  ArrowLeft,
  X
} from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

const navItems = [
  { to: "/app", icon: LayoutDashboard, label: "Boshqaruv paneli" },
  { to: "/app/teachers", icon: UserCheck, label: "O'qituvchilar va Maoshlar" },
  { to: "/app/leads", icon: UserPlus, label: "Lidlar va Zayavkalar" },
  { to: "/app/students", icon: Users, label: "O'quvchilar" },
  { to: "/app/courses", icon: BookOpen, label: "Kurslar" },
  { to: "/app/schedule", icon: Calendar, label: "Darslar jadvali" },
  { to: "/app/attendance", icon: ClipboardCheck, label: "Davomat" },
  { to: "/app/payments", icon: CreditCard, label: "To'lovlar" },
  { to: "/app/analytics", icon: BarChart3, label: "To'lovlar Analitika" },
  { to: "/app/certificates", icon: Award, label: "Imtihonlar & Sertifikatlar" },
  { to: "/app/roles", icon: Shield, label: "Rollar va Ruxsatlar" },
  { to: "/app/sms", icon: MessageSquare, label: "SMS & Bildirishnomalar" },
  { to: "/app/settings", icon: Settings, label: "Sozlamalar" },
];

export default function Layout() {
  const { signOut, session } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { org } = useOrg();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [staffSession, setStaffSession] = useState<{ id: string; full_name: string; email: string; role: string } | null>(() => {
    const raw = localStorage.getItem('active_staff_session');
    return raw ? JSON.parse(raw) : null;
  });

  const [pendingPayment, setPendingPayment] = useState<any>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const saasUzcard = localStorage.getItem('saas_uzcard') || '8600 1204 8921 4455';
  const saasHumo = localStorage.getItem('saas_humo') || '9860 0214 7789 2211';
  const saasOwner = localStorage.getItem('saas_owner_name') || 'Sardor Alimov';
  const saasBasic = localStorage.getItem('saas_basic_price') || '300,000 UZS';
  const saasPro = localStorage.getItem('saas_pro_price') || '800,000 UZS';

  const [payMonths, setPayMonths] = useState(1);
  const [payAmount, setPayAmount] = useState(() => localStorage.getItem('saas_basic_price') || "300,000 UZS");

  // Receipt image and text details
  const [receiptBase64, setReceiptBase64] = useState('');
  const [receiptPreview, setReceiptPreview] = useState('');
  const [receiptText, setReceiptText] = useState('');

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Fayl hajmi juda katta (maksimal 2MB)");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setReceiptBase64(base64String);
      setReceiptPreview(base64String);
    };
    reader.readAsDataURL(file);
  };

  // Rejection countdown state
  const [rejectCountdown, setRejectCountdown] = useState(5);

  useEffect(() => {
    if (org && org.is_active === false) {
      const checkPaymentStatus = () => {
        supabase.from('saas_payments')
          .select('*')
          .eq('org_id', org.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
          .then(({ data }) => {
            if (data) {
              setPendingPayment(data);
              // If it got approved, reload the window to activate immediately!
              if (data.status === 'approved') {
                window.location.reload();
              }
            }
          });
      };

      checkPaymentStatus();
      const interval = setInterval(checkPaymentStatus, 4000);
      return () => clearInterval(interval);
    }
  }, [org]);

  useEffect(() => {
    if (pendingPayment && pendingPayment.status === 'rejected') {
      const interval = setInterval(() => {
        setRejectCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            // Sign out and redirect to landing page
            localStorage.removeItem('active_staff_session');
            signOut().then(() => {
              navigate("/", { replace: true });
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [pendingPayment]);

  const handleSelectMonths = (m: number) => {
    setPayMonths(m);
    if (m === 1) setPayAmount(saasBasic);
    else if (m === 3) setPayAmount(saasPro);
    else if (m === 6) {
      // Roughly compute 6 month subscription price based on basic
      setPayAmount("1,500,000 UZS");
    }
  };

  const handleSubmitReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;

    if (!receiptBase64 && !receiptText.trim()) {
      alert("Iltimos, to'lov cheki rasmini yuklang yoki tranzaksiya izohini kiriting!");
      return;
    }

    setSubmittingPayment(true);
    
    const payload = {
      org_id: org.id,
      org_name: org.name,
      amount: payAmount,
      months: payMonths,
      receipt_img: receiptBase64 || receiptText.trim() || 'Skrinshot yuborilmagan',
      status: 'pending',
    };

    const { data, error } = await supabase.from('saas_payments').insert(payload).select().single();
    if (!error && data) {
      setPendingPayment(data);
      alert("To'lovingiz yuborildi! Tizim egasi chekni tasdiqlagach, 5 daqiqada faollashadi.");
    } else {
      console.error("To'lov saqlashda xatolik:", error);
      alert("To'lovni saqlashda xatolik yuz berdi: " + (error?.message || "Noma'lum xato"));
    }
    setSubmittingPayment(false);
  };

  const isModuleAllowed = (to: string): boolean => {
    if (!staffSession) return true;
    
    let key = '';
    if (to === '/app') key = 'dashboard';
    else if (to.startsWith('/app/leads')) key = 'leads';
    else if (to.startsWith('/app/students')) key = 'students';
    else if (to.startsWith('/app/courses')) key = 'courses';
    else if (to.startsWith('/app/schedule')) key = 'schedule';
    else if (to.startsWith('/app/attendance')) key = 'attendance';
    else if (to.startsWith('/app/payments')) key = 'payments';
    else if (to.startsWith('/app/analytics')) key = 'analytics';
    else if (to.startsWith('/app/teachers')) key = 'teachers';
    else if (to.startsWith('/app/certificates')) key = 'certificates';
    else if (to.startsWith('/app/roles')) key = 'roles';
    else if (to.startsWith('/app/sms')) key = 'sms';
    else if (to.startsWith('/app/settings')) key = 'settings';

    const r = staffSession.role.toLowerCase();
    
    // Staff members can NEVER see 'settings' and 'roles'
    if (['settings', 'roles'].includes(key)) return false;

    if (r === 'admin') {
      return true; // Admin can see all other sections
    }
    if (r.includes('menejer') || r.includes('manager')) {
      return ['dashboard', 'leads', 'students', 'courses', 'schedule', 'attendance', 'sms'].includes(key);
    }
    if (r.includes('kassir') || r.includes('cashier')) {
      return ['dashboard', 'students', 'payments', 'analytics'].includes(key);
    }
    if (r.includes('ustoz') || r.includes('teacher') || r.includes('mentor')) {
      return ['dashboard', 'schedule', 'attendance', 'certificates'].includes(key);
    }
    return ['dashboard', 'students', 'courses', 'schedule', 'attendance'].includes(key);
  };

  const handleSignOut = async () => {
    localStorage.removeItem('active_staff_session');
    await signOut();
    navigate("/login");
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 dark:bg-slate-950 border-r border-slate-800 dark:border-slate-800 transform transition-transform duration-200 ease-in-out overflow-hidden no-scrollbar ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-white font-bold text-lg leading-tight truncate">
                  {org?.name || "FocusCRM"}
                </h1>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-slate-400 text-xs">CRM Tizimi</p>
                  <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-emerald-400 transition-colors font-bold"
                  >
                    <ArrowLeft className="w-3 h-3" /> Qaytish
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Active Plan badge */}
          {org && org.is_active && (
            <div className="mx-4 mt-4 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-between">
              <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {org.plan === 'pro' ? 'Pro Tarif (Faol)' : 'Asosiy Tarif (Faol)'}
              </span>
            </div>
          )}

          {/* Desktop PWA Install Button */}
          <div className="mt-3">
            <InstallPWA />
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto no-scrollbar">
            {navItems.filter(item => isModuleAllowed(item.to)).map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/app"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-400 shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 mb-3 px-4">
              <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center">
                <span className="text-emerald-400 text-sm font-bold">
                  {staffSession ? staffSession.full_name[0] : (session?.user?.email?.[0]?.toUpperCase() || "A")}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-200 truncate">
                  {staffSession ? staffSession.full_name : "Administrator"}
                </p>
                <p className="text-xs text-emerald-400 font-semibold truncate">
                  {staffSession ? `🔑 Rol: ${staffSession.role}` : (session?.user?.email || "Markaz Egasi")}
                </p>
              </div>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all mb-1"
            >
              {resolvedTheme === "dark" ? (
                <>
                  <Sun className="w-4 h-4" />
                  Ochiq rejim
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  Qorong'i rejim
                </>
              )}
            </button>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Chiqish
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Top bar for mobile */}
        <header className="lg:hidden sticky top-0 z-20 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              FocusCRM
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="text-slate-400 hover:text-amber-500"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={handleSignOut}
              className="text-slate-400 hover:text-red-500"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {org?.is_active === false ? (
            <div className="max-w-2xl mx-auto my-8">
              {pendingPayment && pendingPayment.status === 'pending' ? (
                <div className="bg-white dark:bg-slate-800 border border-amber-500/30 rounded-3xl p-8 text-center space-y-6 shadow-xl">
                  <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto border-2 border-amber-500/30">
                    <Clock className="w-8 h-8 animate-pulse" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">⏳ To'lov Ko'rib Chiqilmoqda</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      Sizning <strong>{payAmount}</strong> miqdoridagi to'lov chekingiz muvaffaqiyatli yuborildi. Tizim egasi to'lovni tasdiqlashi bilan obuna avtomatik faollashadi.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl text-left text-xs space-y-2 border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between text-slate-500">
                      <span>Markaz nomi:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{org.name}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Obuna muddati:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{payMonths} oy</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Holat:</span>
                      <span className="font-bold text-amber-500 flex items-center gap-1">Tekshirilmoqda</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400">
                    Odatda tekshirish 5-10 daqiqa vaqt oladi. Muammolar bo'yicha texnik ko'mak: +998 90 987 65 43
                  </p>
                </div>
              ) : pendingPayment && pendingPayment.status === 'rejected' ? (
                <div className="bg-white dark:bg-slate-800 border border-red-500/30 rounded-3xl p-8 text-center space-y-6 shadow-xl">
                  <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto border-2 border-red-500/30">
                    <AlertTriangle className="w-8 h-8 text-red-500 animate-bounce" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">❌ To'lov Rad Etildi</h3>
                    <p className="text-sm text-red-500 font-bold max-w-md mx-auto">
                      Siz yuborgan to'lov cheki tasdiqlanmadi va rad etildi!
                    </p>
                    <p className="text-xs text-slate-550 dark:text-slate-400 max-w-md mx-auto">
                      Iltimos, kiritilgan ma'lumotlarni qaytadan tekshirib ko'ring yoki qo'llab-quvvatlash xizmatiga murojaat qiling.
                    </p>
                  </div>

                  <div className="p-4 bg-red-500/5 rounded-2xl border border-red-500/10">
                    <p className="text-xs text-red-400 font-bold">
                      Sizning to'lovingiz qabul qilinmadi. {rejectCountdown} soniyadan so'ng bosh sahifaga yo'naltirilasiz...
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-2xl space-y-6">
                  <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
                    <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center border-2 border-red-500/20">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white">⚠️ Obuna Muddati Tugadi</h3>
                      <p className="text-xs text-slate-400">Tizimdan foydalanishni davom ettirish uchun to'lovni amalga oshiring</p>
                    </div>
                  </div>

                  {/* Payment accounts */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">To'lov uchun kartalarimiz:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl">
                        <div className="text-[10px] text-indigo-400 font-bold">💳 UZCARD (P2P)</div>
                        <div className="text-sm font-mono font-bold text-slate-900 dark:text-white mt-1">{saasUzcard}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{saasOwner}</div>
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl">
                        <div className="text-[10px] text-indigo-400 font-bold">💳 HUMO (P2P)</div>
                        <div className="text-sm font-mono font-bold text-slate-900 dark:text-white mt-1">{saasHumo}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{saasOwner}</div>
                      </div>
                    </div>
                  </div>

                  {/* Subscription options */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Tariflar:</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { months: 1, label: "1 Oy", price: saasBasic },
                        { months: 3, label: "3 Oy (Chegirma)", price: saasPro },
                        { months: 6, label: "6 Oy (Chegirma)", price: "1,500,000 UZS" },
                      ].map(opt => (
                        <button
                          key={opt.months}
                          type="button"
                          onClick={() => handleSelectMonths(opt.months)}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            payMonths === opt.months
                              ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                          }`}
                        >
                          <div className="text-xs font-bold">{opt.label}</div>
                          <div className="text-[10px] opacity-80 mt-0.5">{opt.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Receipt upload form */}
                  <form onSubmit={handleSubmitReceipt} className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-700 text-left">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Tranzaksiya izohi / Karta egasi ismi (ixtiyoriy)
                        </label>
                        <input
                          type="text"
                          value={receiptText}
                          onChange={(e) => setReceiptText(e.target.value)}
                          placeholder="Masalan: Latipova Salomat / Tranzaksiya #89421"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          To'lov cheki rasmi (Click, Payme yoki bank cheki skrinshoti)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleReceiptUpload}
                          className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 file:cursor-pointer cursor-pointer bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2"
                        />
                        {receiptPreview && (
                          <div className="mt-3 relative w-32 h-32 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 mx-auto group">
                            <img src={receiptPreview} className="w-full h-full object-cover" alt="Chek" />
                            <button
                              type="button"
                              onClick={() => { setReceiptPreview(''); setReceiptBase64(''); }}
                              className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingPayment}
                      className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> {submittingPayment ? 'Yuborilmoqda...' : `To'lovni Tasdiqlashga Yuborish (${payAmount}) 🚀`}
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
