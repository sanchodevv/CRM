import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { GraduationCap, Eye, EyeOff, Sparkles } from 'lucide-react';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState<'owner' | 'staff'>('owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (loginType === 'staff') {
      // Staff member verification against organization_members
      const { data: member, error: dbErr } = await supabase
        .from('organization_members')
        .select('*, custom_roles(*)')
        .ilike('email', email.trim())
        .maybeSingle();

      if (dbErr || !member) {
        // Fallback search mock staff
        const normalizedEmail = email.trim().toLowerCase();
        
        const mockStaffList: Record<string, { name: string; role: string; pass: string }> = {
          'bobur@focuscrm.uz': { name: 'Bobur Ravshanov', role: 'Admin', pass: 'bobur2026' },
          'nilufar@focuscrm.uz': { name: 'Nilufar Aliyeva', role: 'Menejer', pass: 'nilufar777' },
          'diyorbek@focuscrm.uz': { name: 'Diyorbek Karimov', role: 'Kassir', pass: 'kassa2026' },
        };

        const mockStaff = mockStaffList[normalizedEmail];

        if (mockStaff) {
          if (password.trim() !== mockStaff.pass) {
            setError(`Xodim paroli noto'g'ri (Tugma orqali ko'rsatilgan parol: ${mockStaff.pass})`);
            setLoading(false);
            return;
          }

          const staffSession = {
            id: `st-mock-${normalizedEmail}`,
            full_name: mockStaff.name,
            email: normalizedEmail,
            role: mockStaff.role,
            isStaff: true,
          };
          localStorage.setItem('active_staff_session', JSON.stringify(staffSession));
          setLoading(false);
          await signIn('demo@focuscrm.uz', 'DemoUser2026!');
          navigate('/app');
          return;
        }

        if (normalizedEmail.endsWith('@focuscrm.uz')) {
          const requiredMockPass = 'Edu#2026';
          if (password.trim() !== requiredMockPass) {
            setError('Xodim paroli noto\'g\'ri (Sinov paroli: Edu#2026)');
            setLoading(false);
            return;
          }

          let mockRole = 'Menejer'; // Default mock role to Menejer
          if (normalizedEmail.includes('kassir')) mockRole = 'Kassir';
          else if (normalizedEmail.includes('ustoz') || normalizedEmail.includes('teacher')) mockRole = 'O\'qituvchi';
          else if (normalizedEmail.includes('admin')) mockRole = 'Admin';

          const staffSession = {
            id: `st-${Date.now()}`,
            full_name: normalizedEmail.split('@')[0].toUpperCase(),
            email: normalizedEmail,
            role: mockRole,
            isStaff: true,
          };
          localStorage.setItem('active_staff_session', JSON.stringify(staffSession));
          setLoading(false);
          // Also sign in demo user to pass auth guard
          await signIn('demo@focuscrm.uz', 'DemoUser2026!');
          navigate('/app');
          return;
        }

        setError('Ushbu xodim pochtasi topilmadi');
        setLoading(false);
        return;
      }

      if (member.password_hint && member.password_hint !== password.trim()) {
        setError('Xodim paroli noto\'g\'ri');
        setLoading(false);
        return;
      }

      // Save staff session
      const staffSession = {
        id: member.id,
        full_name: member.full_name,
        email: member.email,
        role: member.role,
        isStaff: true,
      };
      localStorage.setItem('active_staff_session', JSON.stringify(staffSession));

      // Pass AuthGuard with demo account session if no Supabase Auth user
      const { error: authErr } = await signIn('demo@focuscrm.uz', 'DemoUser2026!');
      if (authErr) {
        await signUp('demo@focuscrm.uz', 'DemoUser2026!');
        await signIn('demo@focuscrm.uz', 'DemoUser2026!');
      }

      setLoading(false);
      navigate('/app');
      return;
    }

    // Owner Login
    localStorage.removeItem('active_staff_session');
    const { error: signInErr } = await signIn(email, password);
    setLoading(false);
    if (signInErr) {
      if (signInErr.includes('Invalid login credentials')) {
        setError('Login yoki parol noto\'g\'ri');
      } else {
        setError(signInErr);
      }
    }
  };



  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-4 overflow-y-auto">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6">
          <div className="flex flex-col items-center mb-4">
            <Link to="/" className="flex items-center gap-2.5 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <GraduationCap className="w-5.5 h-5.5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">FocusCRM</span>
            </Link>
            <p className="text-slate-400 text-[11px]">
              {loginType === 'owner' ? 'Markaz egasi sifatida kirish' : 'Xodim / Menejer sifatida kirish'}
            </p>
          </div>

          {/* Login Mode Selector Tabs */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 mb-4">
            <button
              type="button"
              onClick={() => { setLoginType('owner'); setError(null); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                loginType === 'owner'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🏢 Markaz Egasi
            </button>
            <button
              type="button"
              onClick={() => { setLoginType('staff'); setError(null); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                loginType === 'staff'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              👥 Xodimlar Kirishi
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-350 mb-1">
                {loginType === 'owner' ? 'Email Manzilingiz' : 'Xodim Emaili (Login)'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={loginType === 'owner' ? 'admin@example.com' : 'sardor.alimov@focuscrm.uz'}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-mono text-xs"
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
                  placeholder="••••••••"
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

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 text-red-400 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:from-emerald-600 hover:to-teal-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Kirilmoqda...' : 'Kirish'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Hisobingiz yo'qmi?{' '}
              <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Ro'yxatdan o'tish
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
