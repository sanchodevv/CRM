import { Link } from 'react-router-dom';
import {
  GraduationCap, Users, BookOpen, ClipboardCheck, CreditCard,
  Calendar, BarChart3, Check, ArrowRight, Star, Zap, Shield, Globe,
  ChevronDown, Play
} from 'lucide-react';

const features = [
  { icon: Users, title: "O'quvchilar boshqaruvi", desc: "O'quvchilarni qo'shish, tahrirlash, kurslarга biriktirish va telefon raqamlari bilan saqlash." },
  { icon: BookOpen, title: "Kurslar va guruhlar", desc: "Cheksiz miqdorda kurs va guruh yarating. Har bir kursga alohida o'quvchilarni biriktiring." },
  { icon: ClipboardCheck, title: "Davomat nazorati", desc: "Har kungi davomatni belgilang, statistikani kuzating va o'tkazib yuborilgan darslarni aniqlang." },
  { icon: CreditCard, title: "To'lovlar tizimi", desc: "Oylik to'lovlarni boshqaring, to'lagan va to'lamagan o'quvchilarni ko'ring." },
  { icon: Calendar, title: "Darslar jadvali", desc: "Xonalar bo'yicha dars jadvalini tuzing, kolliziyalarni aniqlang va boshqaring." },
  { icon: BarChart3, title: "Analitika va hisobotlar", desc: "Daromad, davomat va o'quvchilar statistikasi bo'yicha batafsil grafiklar." },
];

const plans = [
  {
    name: 'Sinov',
    price: 'Bepul',
    period: '14 kun',
    description: 'Tizimni sinab ko\'rish uchun',
    features: ['5 tagacha kurs', '50 tagacha o\'quvchi', 'Barcha asosiy funksiyalar', 'Email qo\'llab-quvvatlash'],
    cta: 'Bepul boshlash',
    highlighted: false,
    badge: null,
  },
  {
    name: 'Asosiy',
    price: '299,000',
    period: '/oy',
    description: "Kichik o'quv markazlar uchun",
    features: ['Cheksiz kurslar', '300 tagacha o\'quvchi', 'Barcha funksiyalar', 'To\'lov boshqaruvi', 'Prioritet qo\'llab-quvvatlash'],
    cta: 'Boshlash',
    highlighted: true,
    badge: 'Mashhur',
  },
  {
    name: 'Pro',
    price: '599,000',
    period: '/oy',
    description: "Katta o'quv markazlar uchun",
    features: ['Cheksiz kurslar va o\'quvchilar', 'Ko\'p filial boshqaruvi', 'Kengaytirilgan analitika', 'API integratsiya', '24/7 qo\'llab-quvvatlash'],
    cta: 'Bog\'lanish',
    highlighted: false,
    badge: null,
  },
];

const stats = [
  { value: '500+', label: "O'quv markazlar" },
  { value: '50,000+', label: "O'quvchilar" },
  { value: '99.9%', label: "Ishlash vaqti" },
  { value: '4.9★', label: "Foydalanuvchi bahosi" },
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
  {
    name: "Bobur Toshmatov",
    role: "SmartLearn ta'lim markazi",
    text: "Oylik hisobotlarni olish juda qulay. Moliyaviy ko'rsatkichlarni real vaqtda kuzatish biznesimizni rivojlantirishga yordam berdi.",
    avatar: "B",
  },
];

export default function Landing() {
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-700/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-slate-900 dark:text-white text-lg">EduCRM</span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
              <button onClick={() => scrollToSection('features')} className="hover:text-emerald-600 transition-colors">Imkoniyatlar</button>
              <button onClick={() => scrollToSection('pricing')} className="hover:text-emerald-600 transition-colors">Narxlar</button>
              <button onClick={() => scrollToSection('testimonials')} className="hover:text-emerald-600 transition-colors">Fikrlar</button>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
                Kirish
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all"
              >
                Bepul boshlash
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-medium rounded-full border border-emerald-200 dark:border-emerald-800 mb-8">
              <Zap className="w-4 h-4" />
              O'quv markazingizni raqamli boshqaring
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 dark:text-white leading-tight mb-6">
              O'quv markaz{' '}
              <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
                boshqaruvi
              </span>
              {' '}yangi darajada
            </h1>

            <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed mb-10 max-w-2xl mx-auto">
              O'quvchilar, kurslar, davomat va to'lovlarni bir platformada boshqaring.
              Samaradorlikni oshiring, vaqtni tejang.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-2xl shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all text-lg group"
              >
                14 kun bepul sinab ko'ring
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => scrollToSection('features')}
                className="inline-flex items-center gap-3 px-8 py-4 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-lg"
              >
                <Play className="w-5 h-5" />
                Imkoniyatlarni ko'rish
              </button>
            </div>

            <p className="text-sm text-slate-400 mt-6">Kredit karta shart emas · 14 kunlik sinov · Istalgan vaqt bekor qilish</p>
          </div>

          {/* Hero Preview */}
          <div className="mt-16 relative">
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-700 rounded-3xl p-6 border border-slate-200/60 dark:border-slate-600/60 shadow-2xl">
              {/* Fake browser bar */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex-1 mx-4 bg-slate-200 dark:bg-slate-700 rounded-lg h-5 text-xs flex items-center px-3 text-slate-500">
                    educrm.uz/app
                  </div>
                </div>
                {/* Dashboard preview */}
                <div className="p-5 grid grid-cols-4 gap-3">
                  {[
                    { label: "O'quvchilar", value: "247", color: "bg-blue-500" },
                    { label: "Kurslar", value: "12", color: "bg-emerald-500" },
                    { label: "Oylik daromad", value: "12.4M", color: "bg-amber-500" },
                    { label: "Davomat", value: "94%", color: "bg-teal-500" },
                  ].map(card => (
                    <div key={card.label} className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3">
                      <div className={`w-8 h-8 ${card.color} rounded-lg mb-2 opacity-80`} />
                      <div className="text-lg font-bold text-slate-900 dark:text-white">{card.value}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{card.label}</div>
                    </div>
                  ))}
                </div>
                <div className="px-5 pb-5 grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 h-28">
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Haftalik davomat</div>
                    <div className="flex items-end gap-1 h-12">
                      {[60, 80, 70, 95, 85, 75, 90].map((h, i) => (
                        <div key={i} className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 h-28">
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Oylik tushum</div>
                    <div className="space-y-2">
                      {['May', 'Iyun', 'Iyul'].map((m, i) => (
                        <div key={m} className="flex items-center gap-2">
                          <div className="text-xs text-slate-500 w-8">{m}</div>
                          <div className="flex-1 bg-slate-200 dark:bg-slate-600 rounded h-2">
                            <div className="bg-gradient-to-r from-amber-400 to-orange-500 h-full rounded" style={{ width: `${[70, 85, 90][i]}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Floating cards */}
            <div className="absolute -top-6 -left-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-4 border border-slate-200/60 dark:border-slate-700/60 hidden lg:flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">+12 o'quvchi</div>
                <div className="text-xs text-slate-400">Bu hafta qo'shildi</div>
              </div>
            </div>
            <div className="absolute -bottom-6 -right-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-4 border border-slate-200/60 dark:border-slate-700/60 hidden lg:flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">3,200,000 so'm</div>
                <div className="text-xs text-slate-400">Bugungi to'lovlar</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-4xl font-bold text-slate-900 dark:text-white mb-2">{s.value}</div>
                <div className="text-slate-500 dark:text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Hamma narsa bir joyda</h2>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              O'quv markazingizni boshqarish uchun kerakli barcha vositalar
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 transition-all hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25 mb-4">
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Oddiy va shaffof narxlar</h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">O'quv markazingiz hajmiga qarab tanlang</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-8 ${
                  plan.highlighted
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-2xl shadow-emerald-500/30 scale-105'
                    : 'bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-amber-400 text-amber-900 text-xs font-bold rounded-full">
                    {plan.badge}
                  </span>
                )}
                <div className="mb-6">
                  <h3 className={`text-lg font-semibold mb-1 ${plan.highlighted ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{plan.name}</h3>
                  <p className={`text-sm mb-4 ${plan.highlighted ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>{plan.description}</p>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{plan.price}</span>
                    {plan.price !== 'Bepul' && <span className={`text-sm ${plan.highlighted ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>so'm</span>}
                    <span className={`text-sm ${plan.highlighted ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-3">
                      <Check className={`w-5 h-5 flex-shrink-0 ${plan.highlighted ? 'text-emerald-200' : 'text-emerald-500'}`} />
                      <span className={`text-sm ${plan.highlighted ? 'text-emerald-50' : 'text-slate-600 dark:text-slate-300'}`}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block text-center py-3 px-6 rounded-xl font-semibold transition-all ${
                    plan.highlighted
                      ? 'bg-white text-emerald-600 hover:bg-emerald-50'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Foydalanuvchilar nima deydi?</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{t.name}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-500 to-teal-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Bugun boshlang, 14 kun bepul!
          </h2>
          <p className="text-xl text-emerald-100 mb-10">
            O'quv markazingizni zamonaviy tizim bilan boshqarishni hoziroq boshlang.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-3 px-10 py-4 bg-white text-emerald-600 font-bold rounded-2xl shadow-2xl hover:bg-emerald-50 transition-all text-lg group"
            >
              Ro'yxatdan o'tish
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-10 text-emerald-100 text-sm">
            <span className="flex items-center gap-2"><Shield className="w-4 h-4" /> Xavfsiz ma'lumotlar</span>
            <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> Istalgan qurilmadan</span>
            <span className="flex items-center gap-2"><Zap className="w-4 h-4" /> Tez va ishonchli</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-slate-900 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">EduCRM</span>
            </div>
            <p className="text-slate-400 text-sm">© 2026 EduCRM. Barcha huquqlar himoyalangan.</p>
            <div className="flex gap-6 text-sm text-slate-400">
              <Link to="/login" className="hover:text-white transition-colors">Kirish</Link>
              <Link to="/register" className="hover:text-white transition-colors">Ro'yxatdan o'tish</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
