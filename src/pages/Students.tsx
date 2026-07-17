import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Student, Course } from '../types';
import { UserPlus, Pencil, Trash2, Search, X, Check } from 'lucide-react';

export default function Students() {
  const { org } = useOrg();
  const [students, setStudents] = useState<(Student & { courses: Course[] })[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState({ full_name: '', phone: '', age: '' });
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    const { data } = await supabase.from('courses').select('*').order('name');
    setAllCourses(data ?? []);
  };

  const fetchStudents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('students')
      .select('*, student_courses(course_id, courses(*))')
      .order('created_at', { ascending: false });

    if (data) {
      const mapped = data.map((s: any) => ({
        ...s,
        courses: (s.student_courses ?? []).map((sc: any) => sc.courses).filter(Boolean),
      }));
      setStudents(mapped);
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ full_name: '', phone: '', age: '' });
    setSelectedCourseIds([]);
    setShowModal(true);
  };

  const openEdit = (student: Student & { courses: Course[] }) => {
    setEditing(student);
    setForm({ full_name: student.full_name, phone: student.phone, age: String(student.age) });
    setSelectedCourseIds(student.courses.map((c) => c.id));
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const age = parseInt(form.age);
    if (!form.full_name || !form.phone || isNaN(age) || age < 1) {
      setSaving(false);
      return;
    }

    if (editing) {
      const { error } = await supabase
        .from('students')
        .update({ full_name: form.full_name, phone: form.phone, age })
        .eq('id', editing.id);
      if (error) { setSaving(false); return; }

      const existingIds = students.find(s => s.id === editing.id)?.courses.map(c => c.id) ?? [];
      const toAdd = selectedCourseIds.filter(id => !existingIds.includes(id));
      const toRemove = existingIds.filter(id => !selectedCourseIds.includes(id));

      if (toRemove.length > 0) {
        await supabase.from('student_courses').delete().eq('student_id', editing.id).in('course_id', toRemove);
      }
      if (toAdd.length > 0) {
        await supabase.from('student_courses').insert(toAdd.map(course_id => ({ student_id: editing.id, course_id })));
      }
    } else {
      const { data, error } = await supabase
        .from('students')
        .insert({ full_name: form.full_name, phone: form.phone, age, org_id: org?.id })
        .select()
        .single();
      if (error || !data) { setSaving(false); return; }

      if (selectedCourseIds.length > 0) {
        await supabase.from('student_courses').insert(
          selectedCourseIds.map(course_id => ({ student_id: data.id, course_id, org_id: org?.id }))
        );
      }
    }

    setShowModal(false);
    setSaving(false);
    fetchStudents();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Haqiqatan ham bu o\'quvchini o\'chirmoqchimisiz?')) return;
    await supabase.from('students').delete().eq('id', id);
    fetchStudents();
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourseIds(prev =>
      prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]
    );
  };

  const filtered = students.filter(s =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search)
  );

  const inputCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">O'quvchilar</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Jami {students.length} o'quvchi</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          O'quvchi qo'shish
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Ism yoki telefon raqami bo'yicha qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <p className="text-slate-400">O'quvchilar topilmadi</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">F.I.Sh.</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Telefon</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Yoshi</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kurslar</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Ro'yxatdan o'tgan</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-full flex items-center justify-center">
                          <span className="text-emerald-600 dark:text-emerald-400 text-sm font-bold">{student.full_name[0]}</span>
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white">{student.full_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{student.phone}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{student.age}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {student.courses.length === 0 ? (
                          <span className="text-slate-400 text-sm">Biriktirilmagan</span>
                        ) : (
                          student.courses.map((c) => (
                            <span
                              key={c.id}
                              className="inline-block px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-full"
                            >
                              {c.name}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">
                      {new Date(student.registered_at).toLocaleDateString('uz-UZ')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => openEdit(student)}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(student.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {editing ? 'O\'quvchini tahrirlash' : 'Yangi o\'quvchi'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">F.I.Sh.</label>
                <input type="text" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="To'liq ism sharif" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Telefon raqami</label>
                <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 123 45 67" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Yoshi</label>
                <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="Yosh" min="1" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kurslar</label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-600 rounded-xl p-3 bg-slate-50 dark:bg-slate-700/50">
                  {allCourses.length === 0 ? (
                    <p className="text-slate-400 text-sm">Kurslar mavjud emas</p>
                  ) : (
                    allCourses.map((course) => (
                      <label
                        key={course.id}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600/50 cursor-pointer transition-colors"
                        onClick={() => toggleCourse(course.id)}
                      >
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                            selectedCourseIds.includes(course.id)
                              ? 'bg-emerald-500 border-emerald-500'
                              : 'border-slate-300 dark:border-slate-500'
                          }`}
                        >
                          {selectedCourseIds.includes(course.id) && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className="text-sm text-slate-700 dark:text-slate-200">{course.name}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100 dark:border-slate-700">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all disabled:opacity-50"
              >
                {saving ? 'Saqlanmoqda...' : editing ? 'Saqlash' : 'Qo\'shish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
