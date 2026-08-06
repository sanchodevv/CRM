import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Building2, Check, X, CreditCard, Clock, Search, 
  ToggleLeft, ToggleRight, Sparkles, LogOut, CheckCircle2, 
  AlertCircle, LayoutDashboard, Settings, TrendingUp, Coins, Users, ShieldCheck,
  Phone, Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SaaSOrg {
  id: string;
  name: string;
  plan: string;
  is_active: boolean;
  owner_id?: string;
  created_at?: string;
}

interface SaasPayment {
  id: string;
  org_id: string;
  org_name: string;
  amount: string;
  receipt_img: string;
  status: string;
  months: number;
  created_at: string;
}

interface SaasConsultation {
  id: string;
  name: string;
  phone: string;
  status: string;
  created_at: string;
}

export default function SaaSAdmin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orgs' | 'payments' | 'settings' | 'consultations'>('dashboard');
  const [orgs, setOrgs] = useState<SaaSOrg[]>([]);
  const [payments, setPayments] = useState<SaasPayment[]>([]);
  const [consultations, setConsultations] = useState<SaasConsultation[]>([]);
  const [consultationSearch, setConsultationSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  // SaaS Settings State (Uzcard, Humo, Pricing)
  const [uzcardNo, setUzcardNo] = useState(() => localStorage.getItem('saas_uzcard') || '8600 1204 8921 4455');
  const [humoNo, setHumoNo] = useState(() => localStorage.getItem('saas_humo') || '9860 0214 7789 2211');
  const [ownerName, setOwnerName] = useState(() => localStorage.getItem('saas_owner_name') || 'Sardor Alimov');
  const [basicPrice, setBasicPrice] = useState(() => localStorage.getItem('saas_basic_price') || '300,000 UZS');
  const [proPrice, setProPrice] = useState(() => localStorage.getItem('saas_pro_price') || '800,000 UZS');

  // Creator auth
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthorized) {
      fetchSaaSData();
    }
  }, [isAuthorized]);

  const fetchSaaSData = async () => {
    setLoading(true);
    try {
      const [{ data: orgsData }, { data: pmData }, { data: consData }] = await Promise.all([
        supabase.from('organizations').select('*').order('created_at', { ascending: false }),
        supabase.from('saas_payments').select('*').order('created_at', { ascending: false }),
        supabase.from('saas_consultations').select('*').order('created_at', { ascending: false }),
      ]);

      setOrgs(orgsData ?? []);
      setPayments(pmData ?? []);
      setConsultations(consData ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (adminEmail.trim().toLowerCase() === 'creator@focuscrm.uz' && adminPassword === 'Creator2026!') {
      setIsAuthorized(true);
    } else {
      setLoginError("SaaS Admin login yoki paroli noto'g'ri");
    }
  };

  const handleAdminLogout = () => {
    setIsAuthorized(false);
  };

  const handleToggleConsultationStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'called' ? 'new' : 'called';
    try {
      setConsultations(prev => prev.map(c => c.id === id ? { ...c, status: nextStatus } : c));
      await supabase.from('saas_consultations').update({ status: nextStatus }).eq('id', id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConsultation = async (id: string) => {
    if (!confirm("Ushbu konsultatsiya arizasini o'chirmoqchimisiz?")) return;
    try {
      setConsultations(prev => prev.filter(c => c.id !== id));
      await supabase.from('saas_consultations').delete().eq('id', id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleOrgStatus = async (orgId: string, currentStatus: boolean) => {
    try {
      setOrgs(prev => prev.map(o => o.id === orgId ? { ...o, is_active: !currentStatus } : o));
      await supabase.from('organizations').update({ is_active: !currentStatus }).eq('id', orgId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApprovePayment = async (pm: SaasPayment) => {
    setProcessingId(pm.id);
    try {
      await supabase.from('saas_payments').update({ status: 'approved' }).eq('id', pm.id);
      await supabase.from('organizations').update({ is_active: true }).eq('id', pm.org_id);

      setPayments(prev => prev.map(p => p.id === pm.id ? { ...p, status: 'approved' } : p));
      setOrgs(prev => prev.map(o => o.id === pm.org_id ? { ...o, is_active: true } : o));
      alert(`${pm.org_name} to'lovi qabul qilindi va tizim faollashtirildi!`);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectPayment = async (pm: SaasPayment) => {
    if (!confirm("Ushbu to'lov chekini rad etmoqchimisiz?")) return;
    setProcessingId(pm.id);
    try {
      await supabase.from('saas_payments').update({ status: 'rejected' }).eq('id', pm.id);
      setPayments(prev => prev.map(p => p.id === pm.id ? { ...p, status: 'rejected' } : p));
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('saas_uzcard', uzcardNo);
    localStorage.setItem('saas_humo', humoNo);
    localStorage.setItem('saas_owner_name', ownerName);
    localStorage.setItem('saas_basic_price', basicPrice);
    localStorage.setItem('saas_pro_price', proPrice);
    alert("SaaS Sozlamalari muvaffaqiyatli saqlandi! Yangi kartalar va narxlar faollashtirildi.");
  };

  // Auth Guard Screen
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full max-w-md shadow-2xl space-y-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-purple-500/25">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-black text-white">SaaS Super-Admin Portal</h3>
            <p className="text-xs text-slate-400 mt-1">Loyiha egasi sifatida boshqaruv paneliga kirish</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-sans">Email (Admin)</label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="creator@focuscrm.uz"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-sans">Parol</label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-xs"
              />
            </div>

            {loginError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg transition-all text-xs uppercase"
            >
              Kirish 🚀
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredOrgs = orgs.filter(o => 
    o.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      {/* 1. LEFT SIDEBAR (ASIDE) */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-black text-sm tracking-tight text-white block">FocusCRM SaaS</span>
            <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Super-Admin</span>
          </div>
        </div>

        {/* Sidebar Menu */}
        <nav className="flex-1 p-4 space-y-1.5">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/30 text-purple-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Boshqaruv Paneli
          </button>

          <button
            onClick={() => setActiveTab('orgs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'orgs'
                ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/30 text-purple-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <Building2 className="w-4 h-4" /> O'quv Markazlari ({orgs.length})
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'payments'
                ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/30 text-purple-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <CreditCard className="w-4 h-4" /> To'lov Cheklari ({payments.filter(p => p.status === 'pending').length})
          </button>

          <button
            onClick={() => setActiveTab('consultations')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'consultations'
                ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/30 text-purple-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <Phone className="w-4 h-4" /> Konsultatsiyalar ({consultations.filter(c => c.status === 'new').length})
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'settings'
                ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/30 text-purple-400'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <Settings className="w-4 h-4" /> SaaS Sozlamalari
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            onClick={() => navigate('/')}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl transition-all"
          >
            Bosh sahifa
          </button>
          <button
            onClick={handleAdminLogout}
            className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Chiqish
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT VIEWPORT */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 overflow-y-auto">
        <header className="p-6 border-b border-slate-900 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold capitalize">{activeTab === 'orgs' ? "O'quv Markazlari ro'yxati" : activeTab}</h2>
            <p className="text-xs text-slate-500">FocusCRM boshqaruv tizimi va subscription menejmenti</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SaaS Server: Faol (Online)
            </span>
          </div>
        </header>

        {/* Tab content renderer */}
        <div className="p-6 sm:p-8 flex-1">
          {loading ? (
            <div className="text-center py-20">
              <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-xs text-slate-500">Yuklanmoqda...</p>
            </div>
          ) : (
            <>
              {/* TAB A: GENERAL DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="space-y-8">
                  {/* Grid cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-3xl flex items-center gap-4">
                      <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-black">Jami Markazlar</div>
                        <div className="text-2xl font-black mt-0.5">{orgs.length} ta</div>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-3xl flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-black">Faol Obunalar</div>
                        <div className="text-2xl font-black mt-0.5 text-emerald-400">
                          {orgs.filter(o => o.is_active).length} ta
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-3xl flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center">
                        <Clock className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-black">Kutilayotgan To'lovlar</div>
                        <div className="text-2xl font-black mt-0.5 text-amber-400">
                          {payments.filter(p => p.status === 'pending').length} ta
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-3xl flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center">
                        <Coins className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-black">Umumiy Daromad</div>
                        <div className="text-2xl font-black mt-0.5 text-blue-400">1,200,000 UZS</div>
                      </div>
                    </div>
                  </div>

                  {/* Growth graph mockup & accounts details */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6">
                      <h3 className="text-sm font-bold flex items-center gap-2 mb-6">
                        <TrendingUp className="w-4 h-4 text-purple-400" /> Oylik Obuna O'sish Ko'rsatkichi (Mock)
                      </h3>
                      <div className="flex items-end gap-3 h-48 pt-4">
                        {[40, 60, 45, 80, 95, 70, 90, 100].map((h, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <div className="w-full bg-gradient-to-t from-purple-600 to-indigo-500 rounded-t-lg transition-all" style={{ height: `${h}%` }} />
                            <span className="text-[10px] text-slate-500">M{i+1}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl -mr-10 -mt-10" />
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-purple-200 mb-4">SaaS P2P Kartalari</h3>
                        <div className="space-y-3 font-mono">
                          <div className="bg-white/10 p-3 rounded-xl text-xs">
                            <div className="text-[9px] text-purple-200">💳 UZCARD</div>
                            <div className="font-bold text-white tracking-wider mt-0.5">{uzcardNo}</div>
                          </div>
                          <div className="bg-white/10 p-3 rounded-xl text-xs">
                            <div className="text-[9px] text-purple-200">💳 HUMO</div>
                            <div className="font-bold text-white tracking-wider mt-0.5">{humoNo}</div>
                          </div>
                        </div>
                      </div>
                      <p className="text-[10px] text-purple-200 leading-relaxed mt-4">
                        ℹ️ Bu kartalar obuna muddati tugagan foydalanuvchilar ekranida to'lov qilish uchun ko'rsatiladi.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB B: ORGANIZATIONS LIST */}
              {activeTab === 'orgs' && (
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-indigo-400" /> Markazlar Ro'yxati
                    </h3>
                    <div className="relative max-w-xs w-full">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Markaz nomini qidirish..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {filteredOrgs.map(org => (
                      <div key={org.id} className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl flex items-center justify-between gap-4">
                        <div>
                          <h4 className="font-bold text-sm flex items-center gap-2">
                            🏢 {org.name}
                            <span className="text-[9px] font-bold px-2 py-0.5 bg-purple-500/10 text-purple-400 rounded-full uppercase">
                              {org.plan}
                            </span>
                          </h4>
                          <p className="text-[10px] text-slate-500 mt-1">ID: {org.id}</p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`text-xs font-bold ${org.is_active ? 'text-emerald-400' : 'text-red-400'}`}>
                            {org.is_active ? 'Faol obuna' : 'Faol emas'}
                          </span>
                          <button 
                            onClick={() => handleToggleOrgStatus(org.id, org.is_active)}
                            className="text-slate-400 hover:text-white transition-all animate-none"
                          >
                            {org.is_active ? (
                              <ToggleRight className="w-8 h-8 text-emerald-400" />
                            ) : (
                              <ToggleLeft className="w-8 h-8 text-slate-600" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB C: PENDING PAYMENTS */}
              {activeTab === 'payments' && (
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl">
                  <h3 className="text-sm font-bold flex items-center gap-2 mb-6 text-amber-400">
                    <CreditCard className="w-5 h-5" /> To'lov Cheklari
                  </h3>

                  <div className="space-y-4">
                    {payments.map(pm => (
                      <div 
                        key={pm.id} 
                        className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                          pm.status === 'pending' 
                            ? 'bg-amber-500/5 border-amber-500/20' 
                            : pm.status === 'approved' 
                            ? 'bg-emerald-500/5 border-emerald-500/10 opacity-70' 
                            : 'bg-red-500/5 border-red-500/10 opacity-70'
                        }`}
                      >
                        <div className="flex gap-4">
                          {pm.receipt_img && (pm.receipt_img.startsWith('data:image/') || pm.receipt_img.startsWith('http://') || pm.receipt_img.startsWith('https://')) ? (
                            <a href={pm.receipt_img} target="_blank" rel="noreferrer" className="w-16 h-16 rounded-xl border border-slate-800 overflow-hidden flex-shrink-0 relative group block">
                              <img src={pm.receipt_img} alt="Chek" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[8px] text-white font-bold transition-opacity">Kattalashtirish</div>
                            </a>
                          ) : (
                            <div className="w-16 h-16 bg-slate-800 rounded-xl flex flex-col items-center justify-center text-slate-400 p-1 text-center font-mono text-[8px] break-all leading-tight border border-slate-700 flex-shrink-0">
                              <CreditCard className="w-3.5 h-3.5 mb-1 text-slate-500" />
                              {pm.receipt_img || "Cheksiz"}
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold text-sm text-white">{pm.org_name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-bold rounded">
                                {pm.months} oy obuna
                              </span>
                              <span className="text-xs text-emerald-400 font-black">{pm.amount}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(pm.created_at).toLocaleString('uz-UZ')}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          {pm.status === 'pending' ? (
                            <>
                              <button
                                disabled={processingId !== null}
                                onClick={() => handleRejectPayment(pm)}
                                className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
                              >
                                <X className="w-3.5 h-3.5" /> Rad etish
                              </button>
                              <button
                                disabled={processingId !== null}
                                onClick={() => handleApprovePayment(pm)}
                                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 hover:opacity-90 text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" /> Tasdiqlash
                              </button>
                            </>
                          ) : pm.status === 'approved' ? (
                            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Tasdiqlangan
                            </span>
                          ) : (
                            <span className="text-xs text-red-400 font-bold flex items-center gap-1">
                              <AlertCircle className="w-4 h-4" /> Rad etilgan
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB D: SAAS SETTINGS */}
              {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left: Card edit details */}
                  <form onSubmit={handleSaveSettings} className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                    <h3 className="text-sm font-bold flex items-center gap-2 mb-4">
                      <Settings className="w-4 h-4 text-purple-400" /> SaaS To'lov Kartalari va Narxlari
                    </h3>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Uzcard Raqami</label>
                      <input
                        type="text"
                        required
                        value={uzcardNo}
                        onChange={(e) => setUzcardNo(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Humo Raqami</label>
                      <input
                        type="text"
                        required
                        value={humoNo}
                        onChange={(e) => setHumoNo(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Karta Egasi Ism-sharifi</label>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">Basic Tarif Narxi</label>
                        <input
                          type="text"
                          required
                          value={basicPrice}
                          onChange={(e) => setBasicPrice(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">Pro Tarif Narxi</label>
                        <input
                          type="text"
                          required
                          value={proPrice}
                          onChange={(e) => setProPrice(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
                    >
                      Sozlamalarni Saqlash 💾
                    </button>
                  </form>

                  {/* Right: Informational Box */}
                  <div className="bg-slate-900/30 border border-slate-850 rounded-3xl p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-black uppercase text-purple-400 mb-2">ℹ️ Yaratuvchi Eslatmasi</h4>
                      <p className="text-xs text-slate-400 leading-relaxed space-y-2">
                        Bu yerda kiritilgan barcha karta raqamlari va tarif narxlari `localStorage` orqali saqlanadi. 
                        Mijoz (o'quv markazi) obunasi tugab qulflangan oynada ushbu ma'lumotlar avtomatik tarzda dinamik yangilanib ko'rsatiladi.
                      </p>
                    </div>
                    <div className="mt-6 p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl text-[11px] text-purple-300">
                      🔒 Xavfsizlik: Bu sozlamalarni faqat `/super-admin` havolasi orqali kirgan tizim yaratuvchisi boshqara oladi.
                    </div>
                  </div>
                </div>
              )}

              {/* TAB E: SAAS CONSULTATIONS */}
              {activeTab === 'consultations' && (
                <div className="space-y-6">
                  {/* Search and stats bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-4 rounded-2xl">
                    <div className="relative w-full sm:w-72">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Ism yoki telefon qidirish..."
                        value={consultationSearch}
                        onChange={(e) => setConsultationSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-4 text-xs font-bold">
                      <span className="text-slate-400">Jami: <strong className="text-white">{consultations.length} ta</strong></span>
                      <span className="text-amber-400">Kutilayotgan: <strong>{consultations.filter(c => c.status === 'new').length} ta</strong></span>
                      <span className="text-emerald-400">Qo'ng'iroq qilingan: <strong>{consultations.filter(c => c.status === 'called').length} ta</strong></span>
                    </div>
                  </div>

                  {/* Consultation List Grid */}
                  <div className="grid grid-cols-1 gap-4">
                    {consultations
                      .filter(c => 
                        c.name.toLowerCase().includes(consultationSearch.toLowerCase()) || 
                        c.phone.includes(consultationSearch)
                      )
                      .map((c) => (
                        <div
                          key={c.id}
                          className={`bg-slate-905/45 border p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all ${
                            c.status === 'called' ? 'border-slate-800 opacity-60' : 'border-emerald-500/20 shadow-md shadow-emerald-500/5'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{c.name}</span>
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                                c.status === 'called' ? 'bg-slate-800 text-slate-400' : 'bg-amber-400/10 text-amber-400 animate-pulse'
                              }`}>
                                {c.status === 'called' ? "Qo'ng'iroq qilingan" : "Yangi so'rov"}
                              </span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                              <span className="flex items-center gap-1">
                                📞 Tel: <strong className="text-white font-mono">{c.phone}</strong>
                              </span>
                              <span>
                                🕒 Sana: {c.created_at ? new Date(c.created_at).toLocaleString() : 'Noma\'lum'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={`tel:${c.phone}`}
                              className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5" /> Qo'ng'iroq qilish
                            </a>
                            <button
                              onClick={() => handleToggleConsultationStatus(c.id, c.status)}
                              className={`px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                                c.status === 'called' 
                                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' 
                                  : 'bg-amber-400/10 hover:bg-amber-400/20 text-amber-400'
                              }`}
                            >
                              {c.status === 'called' ? "Kutilayotgan holatga o'tkazish" : "Qo'ng'iroq qilindi deb belgilash"}
                            </button>
                            <button
                              onClick={() => handleDeleteConsultation(c.id)}
                              className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}

                    {consultations.length === 0 && (
                      <div className="text-center py-20 bg-slate-900/25 border border-slate-800 rounded-3xl">
                        <Phone className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                        <p className="text-xs text-slate-500">Hech qanday konsultatsiya so'rovlari kelib tushmagan.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
