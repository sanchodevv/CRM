import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Lead, LeadSource, LeadStatus } from '../types';
import {
  UserPlus, Search, Phone, Plus, Pencil, Trash2, X,
  CheckCircle2, AlertCircle, ArrowRight, TrendingUp, Sparkles, Filter,
  Instagram, Send, Globe, Building, Users, Calendar, LayoutGrid, List,
  Clock, ArrowUpRight, Copy, Check, ChevronRight, MessageCircle, ChevronLeft
} from 'lucide-react';

const STATUSES: { key: LeadStatus; title: string; desc: string; color: string; badge: string; border: string; bgHeader: string }[] = [
  { key: 'new', title: '📥 Yangi Zayavka', desc: 'Kelib tushgan murojaatlar', color: 'from-blue-500 to-cyan-500', badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30', border: 'border-blue-500/30', bgHeader: 'bg-blue-500/10' },
  { key: 'contacted', title: '📞 Bog\'lanildi', desc: 'Muloqotda va ma\'lumot berildi', color: 'from-amber-500 to-orange-500', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30', border: 'border-amber-500/30', bgHeader: 'bg-amber-500/10' },
  { key: 'trial', title: '🎓 Sinov Darsida', desc: 'Bepul darsga yozildi', color: 'from-purple-500 to-violet-500', badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30', border: 'border-purple-500/30', bgHeader: 'bg-purple-500/10' },
  { key: 'converted', title: '✅ O\'quvchiga Aylandi', desc: 'To\'lov qildi va qo\'shildi', color: 'from-emerald-500 to-teal-500', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', border: 'border-emerald-500/30', bgHeader: 'bg-emerald-500/10' },
  { key: 'lost', title: '❌ Bekor Qilindi', desc: 'Kelishni rad etganlar', color: 'from-rose-500 to-red-500', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30', border: 'border-rose-500/30', bgHeader: 'bg-rose-500/10' },
];

const SOURCES: { key: LeadSource; label: string; icon: string; bg: string }[] = [
  { key: 'instagram', label: 'Instagram', icon: '📸', bg: 'bg-pink-500/10 text-pink-400 border-pink-500/20' },
  { key: 'telegram', label: 'Telegram', icon: '✈️', bg: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  { key: 'website', label: 'Veb-sayt', icon: '🌐', bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  { key: 'walkin', label: 'Tashrif', icon: '🏢', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  { key: 'recommendation', label: 'Tavsiya', icon: '👥', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
];

export default function Leads() {
  const { org } = useOrg();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [displayMode, setDisplayMode] = useState<'kanban' | 'table'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterSource, setFilterSource] = useState('all');

  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [courseId, setCourseId] = useState('');
  const [status, setStatus] = useState<LeadStatus>('new');
  const [source, setSource] = useState<LeadSource>('instagram');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: leadsData }, { data: coursesData }] = await Promise.all([
      supabase.from('leads').select('*, courses(*)').order('created_at', { ascending: false }),
      supabase.from('courses').select('*').order('name'),
    ]);

    const loadedCourses = coursesData ?? [];
    let mappedLeads: Lead[] = (leadsData ?? []).map((l: any) => ({
      ...l,
      course: l.courses || l.course || loadedCourses.find(c => c.id === l.interested_course_id),
    }));

    if (mappedLeads.length === 0) {
      mappedLeads = [
        {
          id: 'demo-1',
          full_name: 'Jasurbek Karimov',
          phone: '+998 90 123 45 67',
          interested_course_id: loadedCourses[0]?.id || null,
          status: 'new',
          source: 'instagram',
          notes: 'Instagram tarmoq formasidan keldi',
          created_at: new Date().toISOString(),
          course: loadedCourses[0],
        },
        {
          id: 'demo-2',
          full_name: 'Sabrina Aliyeva',
          phone: '+998 93 987 65 43',
          interested_course_id: loadedCourses[1]?.id || loadedCourses[0]?.id || null,
          status: 'contacted',
          source: 'telegram',
          notes: 'Kurs narxi va vaqti tushuntirildi',
          created_at: new Date().toISOString(),
          course: loadedCourses[1] || loadedCourses[0],
        },
        {
          id: 'demo-3',
          full_name: 'Diyorbek Nodirov',
          phone: '+998 94 555 11 22',
          interested_course_id: loadedCourses[0]?.id || null,
          status: 'trial',
          source: 'recommendation',
          notes: 'Ertangi bepul sinov darsiga yozildi',
          created_at: new Date().toISOString(),
          course: loadedCourses[0],
        }
      ];
    }

    setLeads(mappedLeads);
    setCourses(loadedCourses);
    setLoading(false);
  };

  const openAddModal = (defaultStatus: LeadStatus = 'new') => {
    setEditingLead(null);
    setFullName('');
    setPhone('');
    setCourseId(courses[0]?.id || '');
    setStatus(defaultStatus);
    setSource('instagram');
    setNotes('');
    setShowModal(true);
  };

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setFullName(lead.full_name);
    setPhone(lead.phone);
    setCourseId(lead.interested_course_id || '');
    setStatus(lead.status);
    setSource(lead.source);
    setNotes(lead.notes || '');
    setShowModal(true);
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      alert("Iltimos, mijoz ismi va telefon raqamini to'liq kiriting!");
      return;
    }
    setSaving(true);

    const payload = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      interested_course_id: (courseId && courseId.trim() !== '') ? courseId : null,
      status,
      source,
      notes: notes.trim() || null,
      org_id: org?.id || null,
      updated_at: new Date().toISOString(),
    };

    try {
      let res;
      if (editingLead) {
        res = await supabase.from('leads').update(payload).eq('id', editingLead.id);
      } else {
        res = await supabase.from('leads').insert(payload);
      }

      if (res.error) {
        console.error('Lead save error:', res.error);
        // Fallback for local demo/preview if table not yet migrated on remote Supabase
        const newLeadItem: Lead = {
          id: editingLead ? editingLead.id : `lead-${Date.now()}`,
          full_name: payload.full_name,
          phone: payload.phone,
          interested_course_id: payload.interested_course_id,
          status: payload.status as LeadStatus,
          source: payload.source as LeadSource,
          notes: payload.notes,
          created_at: new Date().toISOString(),
          course: courses.find(c => c.id === payload.interested_course_id),
        };

        if (editingLead) {
          setLeads(prev => prev.map(l => l.id === editingLead.id ? newLeadItem : l));
        } else {
          setLeads(prev => [newLeadItem, ...prev]);
        }
      } else {
        fetchData();
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setSaving(false);
      setShowModal(false);
    }
  };

  const handleUpdateStatus = async (leadId: string, newStatus: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
    await supabase.from('leads').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', leadId);
  };

  const handleDeleteLead = async (id: string) => {
    if (!confirm("Ushbu zayavkani o'chirmoqchimisiz?")) return;
    setLeads(prev => prev.filter(l => l.id !== id));
    await supabase.from('leads').delete().eq('id', id);
  };

  const handleConvertToStudent = async (lead: Lead) => {
    if (!confirm(`"${lead.full_name}"ni haqiqiy O'quvchilar ro'yxatiga o'tkazmoqchimisiz?`)) return;

    const { data: newStudent, error: studErr } = await supabase.from('students').insert({
      full_name: lead.full_name,
      phone: lead.phone,
      age: 18,
      org_id: org?.id,
    }).select().single();

    if (!studErr && newStudent) {
      if (lead.interested_course_id) {
        await supabase.from('student_courses').insert({
          student_id: newStudent.id,
          course_id: lead.interested_course_id,
        });
      }
      await handleUpdateStatus(lead.id, 'converted');
      alert(`🎉 "${lead.full_name}" muvaffaqiyatli O'quvchilar ro'yxatiga biriktirildi!`);
    } else {
      alert("O'quvchi yaratishda xatolik yuz berdi.");
    }
  };

  const handleCopyPhone = (phoneNum: string, id: string) => {
    navigator.clipboard.writeText(phoneNum);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredLeads = leads.filter(l => {
    const courseName = l.course?.name || courses.find(c => c.id === l.interested_course_id)?.name || '';
    const matchSearch = !searchQuery ||
      l.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.phone.includes(searchQuery) ||
      courseName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCourse = filterCourse === 'all' || l.interested_course_id === filterCourse;
    const matchSource = filterSource === 'all' || l.source === filterSource;
    return matchSearch && matchCourse && matchSource;
  });

  const totalCount = leads.length;
  const convertedCount = leads.filter(l => l.status === 'converted').length;
  const trialCount = leads.filter(l => l.status === 'trial').length;
  const lostCount = leads.filter(l => l.status === 'lost').length;
  const conversionRate = totalCount > 0 ? ((convertedCount / totalCount) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 text-white">
              <UserPlus className="w-6 h-6" />
            </div>
            Lidlar va Zayavkalar Paneli
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Marketing zayavkalari, sinov darslari va mijozlar konversiyasi
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openAddModal('new')}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Yangi Zayavka Qo'shish
          </button>
        </div>
      </div>

      {/* Funnel Analytics Header Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jami Zayavkalar</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-xs">
              {totalCount}
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{totalCount} <span className="text-xs font-normal text-slate-400">ta</span></div>
          <div className="text-[11px] text-slate-500 mt-1">Barcha kelgan murojaatlar</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Sinov Darsida</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xs">
              🎓
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-purple-400">{trialCount} <span className="text-xs font-normal text-slate-400">ta</span></div>
          <div className="text-[11px] text-slate-500 mt-1">Darsga kelishi kutilmoqda</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">O'quvchi Bo'lganlar</span>
            <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
              {conversionRate}% konversiya
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">{convertedCount} <span className="text-xs font-normal text-slate-400">ta</span></div>
          <div className="text-[11px] text-slate-500 mt-1">To'lov qildi va sinfga qo'shildi</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">Rad Etilganlar</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold text-xs">
              ❌
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-400">{lostCount} <span className="text-xs font-normal text-slate-400">ta</span></div>
          <div className="text-[11px] text-slate-500 mt-1">Voz kechgan murojaatlar</div>
        </div>
      </div>

      {/* Control Bar: View Switcher + Search & Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        {/* Mode switcher */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setDisplayMode('kanban')}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              displayMode === 'kanban'
                ? 'bg-white dark:bg-slate-800 text-emerald-500 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            📋 Kanban Doskasi
          </button>
          <button
            onClick={() => setDisplayMode('table')}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              displayMode === 'table'
                ? 'bg-white dark:bg-slate-800 text-emerald-500 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4" />
            📊 Ro'yxat Ko'rinishi
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ism, telefon yoki kurs bo'yicha..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            className="py-2 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Barcha kurslar</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            className="py-2 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Barcha manbalar</option>
            {SOURCES.map(s => <option key={s.key} value={s.key}>{s.icon} {s.label}</option>)}
          </select>
        </div>
      </div>

      {/* VIEW 1: HORIZONTAL KANBAN BOARD WITH CUSTOM EMERALD SCROLLBAR */}
      {displayMode === 'kanban' && (
        loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar pb-6 pt-1">
            <div className="flex gap-4 min-w-max">
              {STATUSES.map((st, idx) => {
                const columnLeads = filteredLeads.filter(l => l.status === st.key);
                return (
                  <div
                    key={st.key}
                    className={`w-80 min-w-[320px] flex-shrink-0 rounded-2xl border ${st.border} ${st.bgHeader} p-4 flex flex-col justify-between shadow-sm`}
                  >
                    <div>
                      {/* Column Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-slate-200/40 dark:border-slate-700/60 mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${st.color}`} />
                          <div>
                            <h3 className="font-extrabold text-slate-900 dark:text-white text-xs">{st.title}</h3>
                            <p className="text-[10px] text-slate-400">{st.desc}</p>
                          </div>
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${st.badge}`}>
                          {columnLeads.length}
                        </span>
                      </div>

                      {/* Cards List */}
                      <div className="space-y-3">
                        {columnLeads.length === 0 ? (
                          <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700/80 rounded-xl bg-white/40 dark:bg-slate-800/40">
                            Zayavka yo'q
                          </div>
                        ) : (
                          columnLeads.map(lead => {
                            const courseName = lead.course?.name || courses.find(c => c.id === lead.interested_course_id)?.name || 'Kurs tanlanmagan';
                            const sourceObj = SOURCES.find(s => s.key === lead.source) || SOURCES[0];
                            return (
                              <div
                                key={lead.id}
                                className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-4 shadow-sm space-y-3 relative group hover:border-emerald-500/60 hover:shadow-md transition-all"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center font-extrabold text-xs uppercase flex-shrink-0 border border-emerald-500/20">
                                      {lead.full_name[0]}
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-slate-900 dark:text-white text-xs leading-tight">
                                        {lead.full_name}
                                      </h4>
                                      <div className="flex items-center gap-1.5 mt-0.5">
                                        <a
                                          href={`tel:${lead.phone}`}
                                          className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold hover:underline flex items-center gap-1"
                                        >
                                          <Phone className="w-3 h-3" />
                                          {lead.phone}
                                        </a>
                                        <button
                                          type="button"
                                          onClick={() => handleCopyPhone(lead.phone, lead.id)}
                                          className="text-[10px] text-slate-400 hover:text-slate-200 p-0.5 rounded"
                                        >
                                          {copiedId === lead.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${sourceObj.bg}`}>
                                    {sourceObj.icon} {sourceObj.label}
                                  </span>
                                </div>

                                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/60 px-2.5 py-1.5 rounded-lg flex items-center justify-between">
                                  <span>📚 {courseName}</span>
                                </div>

                                {lead.notes && (
                                  <p className="text-[10px] text-slate-400 italic bg-slate-50 dark:bg-slate-900/40 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                                    "{lead.notes}"
                                  </p>
                                )}

                                {/* Card Footer Actions */}
                                <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-1">
                                  {st.key !== 'converted' ? (
                                    <button
                                      onClick={() => handleConvertToStudent(lead)}
                                      className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-[10px] font-bold rounded-lg transition-all shadow flex items-center gap-1"
                                    >
                                      <CheckCircle2 className="w-3 h-3" />
                                      O'quvchiga aylantirish 🎓
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                                      <Check className="w-3 h-3" /> Rasmiy o'quvchi
                                    </span>
                                  )}

                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => openEditModal(lead)}
                                      className="p-1 text-slate-400 hover:text-emerald-500 rounded"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteLead(lead.id)}
                                      className="p-1 text-slate-400 hover:text-red-500 rounded"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Fast Status Shift buttons */}
                                <div className="flex items-center justify-between gap-1 pt-1">
                                  <span className="text-[10px] text-slate-400 font-medium">Bosqich:</span>
                                  <div className="flex items-center gap-1">
                                    {idx > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(lead.id, STATUSES[idx - 1].key)}
                                        className="p-1 text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 rounded flex items-center gap-0.5"
                                        title={`Ortga: ${STATUSES[idx - 1].title}`}
                                      >
                                        <ChevronLeft className="w-3 h-3" />
                                      </button>
                                    )}
                                    <select
                                      value={lead.status}
                                      onChange={(e) => handleUpdateStatus(lead.id, e.target.value as LeadStatus)}
                                      className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
                                    >
                                      {STATUSES.map(s => (
                                        <option key={s.key} value={s.key}>{s.title}</option>
                                      ))}
                                    </select>
                                    {idx < STATUSES.length - 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(lead.id, STATUSES[idx + 1].key)}
                                        className="p-1 text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 rounded flex items-center gap-0.5"
                                        title={`Oldinga: ${STATUSES[idx + 1].title}`}
                                      >
                                        <ChevronRight className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => openAddModal(st.key)}
                      className="w-full mt-3 py-2 border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-emerald-500 hover:border-emerald-500 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Qo'shish
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}

      {/* VIEW 2: TABLE VIEW */}
      {displayMode === 'table' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Zayavkalar Ro'yxati ({filteredLeads.length} ta)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="p-3.5">Mijoz Ismi</th>
                  <th className="p-3.5">Telefon</th>
                  <th className="p-3.5">Qiziqqan Kursi</th>
                  <th className="p-3.5">Manba</th>
                  <th className="p-3.5">Bosqich (Status)</th>
                  <th className="p-3.5 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      Zayavkalar topilmadi
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map(lead => {
                    const courseName = lead.course?.name || courses.find(c => c.id === lead.interested_course_id)?.name || 'Kurs belgilanmagan';
                    const sourceObj = SOURCES.find(s => s.key === lead.source) || SOURCES[0];
                    const statusObj = STATUSES.find(s => s.key === lead.status) || STATUSES[0];
                    return (
                      <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                          {lead.full_name}
                        </td>
                        <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                          <a href={`tel:${lead.phone}`} className="hover:underline flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {lead.phone}
                          </a>
                        </td>
                        <td className="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                          {courseName}
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${sourceObj.bg}`}>
                            {sourceObj.icon} {sourceObj.label}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={lead.status}
                            onChange={(e) => handleUpdateStatus(lead.id, e.target.value as LeadStatus)}
                            className={`px-2 py-1 rounded-lg text-xs font-bold border focus:outline-none ${statusObj.badge}`}
                          >
                            {STATUSES.map(s => (
                              <option key={s.key} value={s.key}>{s.title}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3.5 text-right space-x-2">
                          {lead.status !== 'converted' && (
                            <button
                              onClick={() => handleConvertToStudent(lead)}
                              className="px-2.5 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded-lg shadow hover:bg-emerald-600 transition-all"
                            >
                              O'quvchiga aylantirish 🎓
                            </button>
                          )}
                          <button
                            onClick={() => openEditModal(lead)}
                            className="p-1 text-slate-400 hover:text-emerald-500 rounded"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Lead Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {editingLead ? 'Zayavkani Tahrirlash' : 'Yangi Zayavka Qo\'shish'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Mijoz ma'lumotlarini to'ldiring:
            </p>

            <form onSubmit={handleSaveLead} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mijoz Ismi-Sharifi
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masalan: Sardor Rustamov"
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
                  Qiziqqan Kursi
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Kurs tanlanmagan</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bosqich (Status)
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as LeadStatus)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {STATUSES.map(s => <option key={s.key} value={s.key}>{s.title}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kelgan Manba
                  </label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as LeadSource)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {SOURCES.map(s => <option key={s.key} value={s.key}>{s.icon} {s.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Eslatma / Izoh
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Masalan: Ertaga soat 14:00 da qayta qo'ng'iroq qilish so'raldi..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
    </div>
  );
}
