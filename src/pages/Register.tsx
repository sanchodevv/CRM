import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import {
  GraduationCap, Eye, EyeOff, Building2, Check, CreditCard,
  ShieldCheck, ArrowLeft, ArrowRight, Lock, CheckCircle2, Copy, LogIn, RefreshCw, Sparkles, Clock, X
} from 'lucide-react';

const RECIPIENT_CARD = '5614 6814 2653 6250';
const RECIPIENT_CARD_RAW = '5614681426536250';

export default function Register() {
  const { signUp, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPlan = searchParams.get('plan') === 'pro' ? 'pro' : 'basic';

  const [step, setStep] = useState<1 | 2 | 3 | 'success'>(1);
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'pro'>(initialPlan);
  
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'click' | 'payme'>('click');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Receipt upload states
  const [receiptBase64, setReceiptBase64] = useState('');
  const [receiptPreview, setReceiptPreview] = useState('');
  
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const planDetails = {
    basic: { name: 'Asosiy Tarif', price: '1,000', priceNum: 1000, desc: '300 tagacha o\'quvchi va barcha asosiy funksiyalar' },
    pro: { name: 'Pro Tarif', price: '2,000', priceNum: 2000, desc: 'Cheksiz o\'quvchilar va ko\'p filialli boshqaruv' },
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsDuplicateEmail(false);

    if (orgName.trim().length < 3) {
      setError('O\'quv markazi nomi kamida 3 ta belgidan iborat bo\'lishi kerak');
      return;
    }
    if (password.length < 6) {
      setError('Parol kamida 6 ta belgidan iborat bo\'lishi kerak');
      return;
    }
    if (password !== confirmPassword) {
      setError('Parollar mos kelmaydi');
      return;
    }

    setStep(2);
  };

  const handleStep2Next = () => {
    setError(null);
    setIsDuplicateEmail(false);
    setStep(3);
  };

  const handleFinalPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsDuplicateEmail(false);

    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 16) {
        setError('Karta raqamini to\'liq kiriting (16 ta raqam)');
        return;
      }
      if (!cardExpiry || cardExpiry.length < 4) {
        setError('Karta amal qilish muddatini to\'liq kiriting (MM/YY)');
        return;
      }
    }

    setLoading(true);

    const { data, error: signUpError } = await signUp(email, password);

    if (signUpError) {
      setLoading(false);
      if (signUpError.includes('already registered') || signUpError.includes('allaqachon')) {
        setIsDuplicateEmail(true);
        setError('Bu email bilan allaqachon ro\'yxatdan o\'tilgan!');
      } else {
        setError(signUpError);
      }
      return;
    }

    if (data.user) {
      const basicPrice = localStorage.getItem('saas_basic_price') || '300,000 UZS';
      const proPrice = localStorage.getItem('saas_pro_price') || '800,000 UZS';

      const { data: newOrg, error: orgError } = await supabase.from('organizations').insert({
        name: orgName.trim(),
        owner_id: data.user.id,
        plan: selectedPlan,
        is_active: false, // Inactive by default, awaiting payment check
      }).select().single();

      if (orgError) {
        setLoading(false);
        setError('Tashkilot yaratishda xatolik yuz berdi. Qaytadan urinib ko\'ring.');
        return;
      }

      if (newOrg) {
        // Register the payment receipt in saas_payments table
        await supabase.from('saas_payments').insert({
          org_id: newOrg.id,
          org_name: newOrg.name,
          amount: selectedPlan === 'pro' ? proPrice : basicPrice,
          months: selectedPlan === 'pro' ? 3 : 1,
          receipt_img: receiptBase64 || (paymentMethod === 'card' ? `Karta: ${cardNumber}` : `To'lov: ${paymentMethod.toUpperCase()}`),
          status: 'pending',
        });
      }

      setLoading(false);
      setStep('success');
      setTimeout(() => navigate('/login'), 8000); // Give user enough time to copy details and read notice
    }
  };

  const handleCopyCard = () => {
    navigator.clipboard.writeText(RECIPIENT_CARD_RAW);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCardNumberChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      setCardExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`);
    } else {
      setCardExpiry(raw);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative w-full max-w-md">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/25 mx-auto mb-6">
              <Clock className="w-10 h-10 text-white animate-pulse" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">To'lov Tasdiqlanish Kutilmoqda</h1>
            <p className="text-xs text-slate-300 mb-4">
              <strong>{orgName}</strong> o'quv markazi muvaffaqiyatli ro'yxatdan o'tdi.
            </p>
            <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-left text-xs space-y-2 mb-6">
              <p className="text-slate-400">📧 Kirish Login: <strong className="text-white font-mono">{email}</strong></p>
              <p className="text-slate-400">🔒 Kirish Parol: <strong className="text-white font-mono">{password}</strong></p>
              <p className="text-amber-400 font-bold border-t border-white/5 pt-2 mt-2">
                ⚠️ Super-Admin to'lovni tasdiqlaganidan so'ng, siz yuqoridagi email va parol orqali tizimga kira olasiz! (Tasdiqlash 5 daqiqa oladi).
              </p>
            </div>
            <p className="text-slate-500 text-[10px]">
              Login sahifasiga yo'naltirilmoqda...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-4 overflow-y-auto">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-xl">

        {/* Header logo */}
        <div className="flex flex-col items-center mb-4">
          <Link to="/" className="flex items-center gap-2.5 mb-1.5">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <GraduationCap className="w-5.5 h-5.5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">FocusCRM</span>
          </Link>
          <p className="text-slate-400 text-center text-xs">
            O'quv markazni ro'yxatdan o'tkazish va obunani faollashtirish
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-between mb-5 px-6">
          {[
            { num: 1, title: "Ma'lumotlar" },
            { num: 2, title: "Tarif" },
            { num: 3, title: "To'lov" },
          ].map((s, idx) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  step === s.num
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-4 ring-emerald-500/20'
                    : typeof step === 'number' && step > s.num
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-white/5 text-slate-500 border border-white/10'
                }`}
              >
                {typeof step === 'number' && step > s.num ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span className={`text-xs font-medium hidden sm:inline ${step === s.num ? 'text-white' : 'text-slate-500'}`}>
                {s.title}
              </span>
              {idx < 2 && <div className="w-8 sm:w-16 h-0.5 bg-white/10 mx-1 sm:mx-2" />}
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8">
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-4 text-red-400 text-sm">
              <div className="font-semibold mb-1">{error}</div>
              {isDuplicateEmail && (
                <div className="flex flex-col sm:flex-row gap-2 mt-3 pt-3 border-t border-red-500/20">
                  <Link
                    to="/login"
                    className="flex-1 py-2 px-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  >
                    <LogIn className="w-4 h-4" />
                    Tizimga Kirish (Login)
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setIsDuplicateEmail(false);
                      setStep(1);
                    }}
                    className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Boshqa Email Kiritish
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 1: Account Information */}
          {step === 1 && (
            <form onSubmit={handleStep1Next} className="space-y-4">
              <h2 className="text-base font-bold text-white mb-3">1. Tashkilot va admin ma'lumotlari</h2>
              
              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1">
                  O'quv markaz nomi
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                    placeholder="Masalan: Bilim Donish Mandali"
                    className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1">Email manzil</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@example.com"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1">Parol</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Kamida 6 ta belgi"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all pr-12 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-350 mb-1">
                  Parolni tasdiqlash
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Parolni qaytadan kiriting"
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center justify-center gap-2 text-xs"
              >
                Keyingisi: Tarif Tanlash
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 2: Plan Selection */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white mb-2">2. Tarif rejasini tanlang</h2>
              <p className="text-slate-400 text-sm mb-4">
                O'quv markazingiz hajmiga mos tarifni tanlang.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Basic Plan */}
                <div
                  onClick={() => setSelectedPlan('basic')}
                  className={`cursor-pointer rounded-xl p-5 border transition-all ${
                    selectedPlan === 'basic'
                      ? 'bg-emerald-500/10 border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-white text-lg">Asosiy</span>
                    {selectedPlan === 'basic' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400 mb-1">
                    {planDetails.basic.price} <span className="text-xs text-slate-400 font-normal">so'm/oy</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {planDetails.basic.desc}
                  </p>
                  <ul className="text-xs text-slate-300 space-y-1.5">
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> 300 tagacha o'quvchi</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Davomat & To'lovlar</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Prioritet yordam</li>
                  </ul>
                </div>

                {/* Pro Plan */}
                <div
                  onClick={() => setSelectedPlan('pro')}
                  className={`cursor-pointer rounded-xl p-5 border transition-all ${
                    selectedPlan === 'pro'
                      ? 'bg-emerald-500/10 border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-white text-lg">Pro</span>
                    {selectedPlan === 'pro' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400 mb-1">
                    {planDetails.pro.price} <span className="text-xs text-slate-400 font-normal">so'm/oy</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {planDetails.pro.desc}
                  </p>
                  <ul className="text-xs text-slate-300 space-y-1.5">
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Cheksiz o'quvchilar</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Ko'p filial boshqaruvi</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> 24/7 Qo'llab-quvvatlash</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3.5 border border-white/10 rounded-xl text-slate-300 hover:bg-white/5 transition-all flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Orqaga
                </button>
                <button
                  type="button"
                  onClick={handleStep2Next}
                  className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center justify-center gap-2"
                >
                  To'lovga O'tish
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment */}
          {step === 3 && (
            <form onSubmit={handleFinalPaymentSubmit} className="space-y-6">
              <h2 className="text-xl font-semibold text-white mb-2">3. Obuna to'lovi</h2>
              
              {/* Order summary box */}
              <div className="bg-slate-800/60 border border-white/10 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Tanlangan tarif:</div>
                  <div className="text-lg font-bold text-white">{planDetails[selectedPlan].name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">To'lov summasi:</div>
                  <div className="text-xl font-extrabold text-emerald-400">{planDetails[selectedPlan].price} so'm</div>
                </div>
              </div>

              {/* Recipient Plastic Card Display Box */}
              <div className="bg-gradient-to-br from-emerald-950/40 to-slate-900/80 border border-emerald-500/40 rounded-xl p-4 text-center">
                <div className="text-xs text-emerald-400 font-medium mb-1 flex items-center justify-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  Qabul qiluvchi Plastik Karta (FocusCRM):
                </div>
                <div className="text-xl sm:text-2xl font-mono font-extrabold text-white tracking-widest my-2 flex items-center justify-center gap-3">
                  <span>{RECIPIENT_CARD}</span>
                  <button
                    type="button"
                    onClick={handleCopyCard}
                    className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-2.5 py-1.5 rounded-lg transition-all font-sans flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'Nusxalandi!' : 'Nusxalash'}
                  </button>
                </div>
                <p className="text-xs text-slate-400">
                  {planDetails[selectedPlan].price} so'm to'lovni ushbu kartaga Click, Payme yoki Karta orqali o'tkazasiz.
                </p>
              </div>

              {/* Payment method selector */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">To'lov usuli</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('click')}
                    className={`py-3 px-3 rounded-xl border text-center text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'click'
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400 ring-2 ring-blue-500/30'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <span className="font-extrabold text-sm text-blue-400">CLICK</span>
                    Click Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('payme')}
                    className={`py-3 px-3 rounded-xl border text-center text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'payme'
                        ? 'bg-teal-500/20 border-teal-500 text-teal-400 ring-2 ring-teal-500/30'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <span className="font-extrabold text-sm text-teal-400">payme</span>
                    Payme Go
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-3 px-3 rounded-xl border text-center text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500/30'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    Plastik Karta
                  </button>
                </div>
              </div>

              {paymentMethod === 'click' && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-center space-y-3">
                  <p className="text-xs text-blue-200">
                    Click ilovasi yoki sayti orqali yuqoridagi <strong>{RECIPIENT_CARD}</strong> kartaga <strong>{planDetails[selectedPlan].price} so'm</strong> o'tkazishingiz mumkin.
                  </p>
                  <a
                    href="https://my.click.uz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg"
                  >
                    Click Ilovasini Ochish (my.click.uz) ↗
                  </a>
                </div>
              )}

              {paymentMethod === 'payme' && (
                <div className="bg-teal-500/10 border border-teal-500/30 rounded-xl p-4 text-center space-y-3">
                  <p className="text-xs text-teal-200">
                    Payme orqali <strong>{RECIPIENT_CARD}</strong> kartaga <strong>{planDetails[selectedPlan].price} so'm</strong> o'tkazishingiz mumkin.
                  </p>
                  <a
                    href="https://payme.uz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg"
                  >
                    Payme Ilovasini Ochish (payme.uz) ↗
                  </a>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Karta raqamingiz (Uzcard, Humo, Visa)
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => handleCardNumberChange(e.target.value)}
                        placeholder="8600 0000 0000 0000"
                        required
                        className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono tracking-wider"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Amal qilish muddati
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        placeholder="MM/YY"
                        required
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono text-center"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        CVC / SMS kod
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="***"
                        required
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Receipt File Upload */}
              <div className="pt-2 border-t border-white/5">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  To'lov cheki rasmi (Click, Payme yoki bank cheki skrinshoti)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-emerald-500/10 file:text-emerald-400 hover:file:bg-emerald-500/20 file:cursor-pointer cursor-pointer bg-white/5 border border-white/10 rounded-xl p-2"
                  />
                </div>
                {receiptPreview && (
                  <div className="mt-3 relative w-36 h-36 rounded-xl overflow-hidden border border-white/10 mx-auto group">
                    <img src={receiptPreview} className="w-full h-full object-cover" alt="Chek" />
                    <button
                      type="button"
                      onClick={() => { setReceiptPreview(''); setReceiptBase64(''); }}
                      className="absolute top-1.5 right-1.5 p-1 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>256-bit xavfsiz shifrlangan to'lov va darhol obunani ishga tushirish</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={loading}
                  className="px-5 py-3.5 border border-white/10 rounded-xl text-slate-300 hover:bg-white/5 transition-all flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Orqaga
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base"
                >
                  {loading ? (
                    "To'lov amalga oshirilmoqda..."
                  ) : (
                    <>
                      {planDetails[selectedPlan].price} so'm To'lash va Ro'yxatdan O'tish
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Hisobingiz bormi?{' '}
              <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Tizimga kirish
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
