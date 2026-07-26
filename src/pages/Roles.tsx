import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { CustomRole, CrmModuleKey, OrganizationMember } from '../types';
import {
  Shield, ShieldAlert, Plus, Pencil, Trash2, X, Check, Save,
  Users, Key, HelpCircle, CheckSquare, Square, Mail, Phone,
  Sparkles, Lock, LayoutDashboard, UserPlus, BookOpen, Calendar,
  ClipboardCheck, CreditCard, BarChart3, MessageSquare, Award, Settings
} from 'lucide-react';

const MODULES: { key: CrmModuleKey; label: string; icon: any; desc: string }[] = [
  { key: 'dashboard', label: 'Boshqaruv Paneli', icon: LayoutDashboard, desc: 'Statistikalar, daromadlar va umumiy ko\'rsatkichlar' },
  { key: 'leads', label: 'Lidlar & Zayavkalar', icon: UserPlus, desc: 'Sales Funnel (Kanban), zayavka olish' },
  { key: 'students', label: 'O\'quvchilar', icon: Users, desc: 'O\'quvchilar ro\'yxati, guruhlar tarkibi' },
  { key: 'courses', label: 'Kurslar', icon: BookOpen, desc: 'Kurslar katalogi va narxlarni boshqarish' },
  { key: 'schedule', label: 'Darslar Jadvali', icon: Calendar, desc: 'Xonalar taqsimoti, dars soatlari' },
  { key: 'attendance', label: 'Davomat', icon: ClipboardCheck, desc: 'O\'quvchilar yo\'qlama hisob-kitobi' },
  { key: 'payments', label: 'To\'lovlar', icon: CreditCard, desc: 'Oylik to\'lovlar va qarzdorlar nazorati' },
  { key: 'analytics', label: 'To\'lovlar Analitika', icon: BarChart3, desc: 'Moliya va foyda tahlili grafiklari' },
  { key: 'teachers', label: 'O\'qituvchilar & Maosh', icon: Users, desc: 'Ustozlar maoshi avtomatik kalkulyatori' },
  { key: 'certificates', label: 'Imtihon & Sertifikat', icon: Award, desc: 'QR-kodli sertifikatlar generatori' },
  { key: 'sms', label: 'SMS Bildirishnomalar', icon: MessageSquare, desc: 'Eskiz.uz eslatma xabarlari yuborish' },
  { key: 'settings', label: 'Tizim Sozlamalari', icon: Settings, desc: 'Markaz ma\'lumotlari va brending' },
  { key: 'roles', label: 'Rollar & Ruxsatlar', icon: Shield, desc: 'Boshqa xodimlar huquqlarini tahrirlash' },
];

export default function Roles() {
  const { org } = useOrg();
  const [activeTab, setActiveTab] = useState<'roles' | 'staff'>('roles');

  const [roles, setRoles] = useState<CustomRole[]>([]);
  const [staff, setStaff] = useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<CustomRole | null>(null);
  const [roleName, setRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');
  const [rolePerms, setRolePerms] = useState<CrmModuleKey[]>([]);

  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<OrganizationMember | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffPassHint, setStaffPassHint] = useState('');

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: rolesData }, { data: staffData }] = await Promise.all([
      supabase.from('custom_roles').select('*').order('created_at'),
      supabase.from('organization_members').select('*').order('created_at'),
    ]);

    let loadedRoles: CustomRole[] = (rolesData ?? []).map((r: any) => ({
      ...r,
      permissions: Array.isArray(r.permissions) ? r.permissions : [],
    }));

    if (loadedRoles.length === 0) {
      loadedRoles = [
        {
          id: 'r-1',
          name: 'Admin',
          description: 'Markazning deyarli barcha bo\'limlari (sozlamalardan tashqari) bilan ishlash',
          permissions: ['dashboard', 'leads', 'students', 'courses', 'schedule', 'attendance', 'payments', 'analytics', 'teachers', 'certificates', 'sms'],
          is_system: true,
          created_at: new Date().toISOString(),
        },
        {
          id: 'r-2',
          name: 'Menejer',
          description: 'Zayavkalar, o\'quvchilar, jadval va SMS xabarlar bilan ishlash',
          permissions: ['dashboard', 'leads', 'students', 'courses', 'schedule', 'attendance', 'sms'],
          is_system: false,
          created_at: new Date().toISOString(),
        },
        {
          id: 'r-3',
          name: 'Kassir',
          description: 'Faqat to\'lovlar, hisob-kitoblar va moliya analitikasi bilan ishlash',
          permissions: ['dashboard', 'students', 'payments', 'analytics'],
          is_system: false,
          created_at: new Date().toISOString(),
        },
        {
          id: 'r-4',
          name: 'O\'qituvchi',
          description: 'Faqat jadval, dars davomati va sertifikat berish bo\'limi',
          permissions: ['dashboard', 'schedule', 'attendance', 'certificates'],
          is_system: false,
          created_at: new Date().toISOString(),
        }
      ];
    }

    let loadedStaff: OrganizationMember[] = staffData ?? [];
    if (loadedStaff.length === 0) {
      loadedStaff = [
        {
          id: 'st-1',
          full_name: 'Bobur Ravshanov',
          email: 'bobur@focuscrm.uz',
          role: 'Admin',
          password_hint: 'bobur2026',
          created_at: new Date().toISOString(),
        },
        {
          id: 'st-2',
          full_name: 'Nilufar Aliyeva',
          email: 'nilufar@focuscrm.uz',
          role: 'Menejer',
          password_hint: 'nilufar777',
          created_at: new Date().toISOString(),
        },
        {
          id: 'st-3',
          full_name: 'Diyorbek Karimov',
          email: 'diyorbek@focuscrm.uz',
          role: 'Kassir',
          password_hint: 'kassa2026',
          created_at: new Date().toISOString(),
        }
      ];
    }

    setRoles(loadedRoles);
    setStaff(loadedStaff);
    setLoading(false);
  };

  const handleOpenAddRole = () => {
    setEditingRole(null);
    setRoleName('');
    setRoleDesc('');
    setRolePerms(['dashboard']);
    setShowRoleModal(true);
  };

  const handleOpenEditRole = (role: CustomRole) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDesc(role.description || '');
    setRolePerms(role.permissions || []);
    setShowRoleModal(true);
  };

  const handleTogglePermission = (moduleKey: CrmModuleKey) => {
    if (rolePerms.includes(moduleKey)) {
      setRolePerms(prev => prev.filter(k => k !== moduleKey));
    } else {
      setRolePerms(prev => [...prev, moduleKey]);
    }
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    setSaving(true);

    const payload = {
      name: roleName.trim(),
      description: roleDesc.trim() || null,
      permissions: rolePerms,
      org_id: org?.id || null,
    };

    try {
      if (editingRole) {
        // Only update database for real custom roles (not mock IDs starting with 'r-')
        if (!editingRole.id.startsWith('r-')) {
          await supabase.from('custom_roles').update(payload).eq('id', editingRole.id);
        }
        setRoles(prev => prev.map(r => r.id === editingRole.id ? { ...r, ...payload } : r));
      } else {
        const { data: newR } = await supabase.from('custom_roles').insert(payload).select().single();
        if (newR) {
          setRoles(prev => [...prev, newR]);
        } else {
          setRoles(prev => [...prev, { id: `r-${Date.now()}`, ...payload, created_at: new Date().toISOString() }]);
        }
      }
    } catch (err) {
      console.warn("Database error, fallback to local state update:", err);
      // Fallback local update
      if (editingRole) {
        setRoles(prev => prev.map(r => r.id === editingRole.id ? { ...r, ...payload } : r));
      } else {
        setRoles(prev => [...prev, { id: `r-${Date.now()}`, ...payload, created_at: new Date().toISOString() }]);
      }
    } finally {
      setSaving(false);
      setShowRoleModal(false);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (!confirm("Ushbu rolni o'chirmoqchimisiz?")) return;

    setRoles(prev => prev.filter(r => r.id !== id));
    if (!id.startsWith('r-')) {
      await supabase.from('custom_roles').delete().eq('id', id);
    }
  };

  // Staff Handlers
  const handleOpenAddStaff = () => {
    setEditingStaff(null);
    setStaffName('');
    setStaffEmail('');
    setStaffRole(roles[1]?.name || 'Menejer');
    setStaffPassHint('edu' + Math.floor(1000 + Math.random() * 9000));
    setShowStaffModal(true);
  };

  const generateCredentials = () => {
    if (!staffName.trim()) {
      alert("Iltimos, avval xodim ism-sharifini kiriting!");
      return;
    }
    const cleanName = staffName.trim().toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .replace(/\s+/g, '.');
    setStaffEmail(`${cleanName}@focuscrm.uz`);
    
    // Generate secure password
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@!";
    let pass = "Focus#";
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setStaffPassHint(pass);
  };

  const copyCredentials = () => {
    const text = `📋 FocusCRM Kirish Ma'lumotlari:\n\n👤 Xodim: ${staffName}\n🔑 Rol: ${staffRole}\n📧 Email (Login): ${staffEmail}\n🔒 Parol: ${staffPassHint}\n\nTizim manzili: http://localhost:5173/login`;
    navigator.clipboard.writeText(text);
    alert("Kirish ma'lumotlari nusxalandi! Xodimga Telegram orqali yuborishingiz mumkin.");
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    setSaving(true);

    const payload = {
      full_name: staffName.trim(),
      email: staffEmail.trim().toLowerCase(),
      role: staffRole,
      password_hint: staffPassHint.trim() || null,
      org_id: org?.id || null,
    };

    if (editingStaff) {
      await supabase.from('organization_members').update(payload).eq('id', editingStaff.id);
      setStaff(prev => prev.map(s => s.id === editingStaff.id ? { ...s, ...payload } : s));
    } else {
      const { data: newS } = await supabase.from('organization_members').insert(payload).select().single();
      if (newS) {
        setStaff(prev => [...prev, newS]);
      } else {
        setStaff(prev => [...prev, { id: `st-${Date.now()}`, ...payload, created_at: new Date().toISOString() }]);
      }
    }

    setSaving(false);
    setShowStaffModal(false);
  };

  const handleDeleteStaff = async (id: string) => {
    if (!confirm("Ushbu xodimni o'chirmoqchimisiz?")) return;
    setStaff(prev => prev.filter(s => s.id !== id));
    await supabase.from('organization_members').delete().eq('id', id);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white">
              <Shield className="w-6 h-6" />
            </div>
            Rollar va Ruxsatlar
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Markaz xodimlari uchun maxsus rollar yaratish va ularning ruxsat huquqlarini boshqarish
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'roles' ? (
            <button
              onClick={handleOpenAddRole}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Yangi Rol Yaratish
            </button>
          ) : (
            <button
              onClick={handleOpenAddStaff}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Yangi Xodim Qo'shish
            </button>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-2 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm max-w-md">
        <button
          onClick={() => setActiveTab('roles')}
          className={`flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'roles'
              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Key className="w-4 h-4" />
          Rollar va Ruxsatlar ({roles.length})
        </button>

        <button
          onClick={() => setActiveTab('staff')}
          className={`flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'staff'
              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          👥 Xodimlar ({staff.length})
        </button>
      </div>

      {/* TAB 1: ROLES & PERMISSIONS MATRIX */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left panel: Roles List */}
          <div className="xl:col-span-1 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Rollar Ro'yxati</h3>
            <div className="grid grid-cols-1 gap-3">
              {roles.map(r => (
                <div
                  key={r.id}
                  onClick={() => handleOpenEditRole(r)}
                  className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm cursor-pointer hover:border-indigo-500/50 hover:shadow-md transition-all relative group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                        🔑 {r.name}
                        {r.is_system && (
                          <span className="text-[9px] font-bold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full">
                            Tizimli
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.description || 'Izoh yozilmagan'}</p>
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteRole(r.id); }}
                      className="p-1 text-slate-400 hover:text-red-500 rounded transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between text-[10px] font-semibold text-slate-400">
                    <span>Kirish ruxsatlari:</span>
                    <span className="text-indigo-400 font-bold">{r.permissions.length} ta modul</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel: Permissions Preview Map */}
          <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-indigo-500" />
                Ruxsatlar Matritsasi (Taqsimot xaritasi)
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3">Modul Nomi</th>
                    {roles.map(r => (
                      <th key={r.id} className="p-3 text-center">{r.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-slate-700 dark:text-slate-200">
                  {MODULES.map(m => (
                    <tr key={m.key} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all">
                      <td className="p-3 py-4 flex items-start gap-2.5">
                        <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg">
                          <m.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{m.label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
                        </div>
                      </td>

                      {roles.map(r => {
                        const hasPerm = r.permissions.includes(m.key);
                        return (
                          <td key={r.id} className="p-3 text-center">
                            <div className="flex justify-center">
                              {hasPerm ? (
                                <div className="w-5 h-5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-lg flex items-center justify-center">
                                  <Check className="w-3.5 h-3.5" />
                                </div>
                              ) : (
                                <div className="w-5 h-5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 rounded-lg flex items-center justify-center">
                                  <X className="w-3 h-3" />
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STAFF LIST */}
      {activeTab === 'staff' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                  <th className="p-4">Xodim ismi</th>
                  <th className="p-4">Email Manzili</th>
                  <th className="p-4">Biriktirilgan Rol</th>
                  <th className="p-4 font-mono">Kirish Kaliti (Hint)</th>
                  <th className="p-4 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs text-slate-700 dark:text-slate-200">
                {staff.map(member => (
                  <tr key={member.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all">
                    <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs uppercase">
                        {member.full_name[0]}
                      </div>
                      {member.full_name}
                    </td>
                    <td className="p-4 font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {member.email}
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-bold">
                        🔑 {member.role}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">{member.password_hint || '••••••••'}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditingStaff(member);
                            setStaffName(member.full_name);
                            setStaffEmail(member.email);
                            setStaffRole(member.role);
                            setStaffPassHint(member.password_hint || '');
                            setShowStaffModal(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-500 rounded"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStaff(member.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
            <button onClick={() => setShowRoleModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {editingRole ? 'Rol Tahrirlash & Ruxsatlar' : 'Yangi Rol Yaratish'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Rol nomi va kirish imkoniyatlarini belgilang:</p>

            <form onSubmit={handleSaveRole} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Rol Nomi</label>
                <input
                  type="text"
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="Masalan: Menejer, Kassir, Resepshn, Mentor"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Izoh / Tavsif</label>
                <input
                  type="text"
                  value={roleDesc}
                  onChange={(e) => setRoleDesc(e.target.value)}
                  placeholder="Rol vazifasi va cheklovlar haqida eslatma"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Checkbox Permission Grid */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Ruxsat Etilgan Modullar</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[30vh] overflow-y-auto p-1 border border-slate-100 dark:border-slate-700 rounded-xl custom-scrollbar">
                  {MODULES.map(m => {
                    const isChecked = rolePerms.includes(m.key);
                    return (
                      <div
                        key={m.key}
                        onClick={() => handleTogglePermission(m.key)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                            : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        <m.icon className="w-4 h-4 shrink-0" />
                        <span className="font-semibold flex-1 truncate">{m.label}</span>
                        {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowRoleModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl">Bekor qilish</button>
                <button type="submit" disabled={saving || editingRole?.is_system} className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold rounded-xl shadow-lg">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button onClick={() => setShowStaffModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {editingStaff ? 'Xodim Ma\'lumotlarini Tahrirlash' : 'Yangi Xodim Qo\'shish'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Xodim ism-familiyasi, pochtasi va biriktiriluvchi rolni tanlang:</p>

            <form onSubmit={handleSaveStaff} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Xodim Ismi-Sharifi</label>
                  <button
                    type="button"
                    onClick={generateCredentials}
                    className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                  >
                    ⚡ Login & Parol Yaratish
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Masalan: Sardor Alimov"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Manzili (Login uchun)</label>
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="sardor@focuscrm.uz"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biriktiriladigan Rol</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {roles.map(r => (
                      <option key={r.id} value={r.name}>🔑 {r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Parol (Login uchun)</label>
                  <input
                    type="text"
                    required
                    value={staffPassHint}
                    onChange={(e) => setStaffPassHint(e.target.value)}
                    placeholder="edu1234"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {staffEmail && staffPassHint && (
                <button
                  type="button"
                  onClick={copyCredentials}
                  className="w-full py-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  📋 Ma'lumotlarni Nusxalash (Telegram uchun)
                </button>
              )}

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowStaffModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl">Bekor qilish</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold rounded-xl shadow-lg">Xodimni Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
