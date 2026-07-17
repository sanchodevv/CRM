import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Student } from '../types';
import { Plus, Pencil, Trash2, X, Users, ChevronRight } from 'lucide-react';

export default function Courses() {
  const { org } = useOrg();
  const [courses, setCourses] = useState<(Course & { student_count: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [showStudents, setShowStudents] = useState<string | null>(null);
  const [courseStudents, setCourseStudents] = useState<Student[]>([]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('courses')
      .select('*, student_courses(student_id)')
      .order('name');

    if (data) {
      const mapped = data.map((c: any) => ({
        ...c,
        student_count: c.student_courses?.length ?? 0,
      }));
      setCourses(mapped);
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setForm({ name: course.name, description: course.description ?? '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    if (!form.name.trim()) { setSaving(false); return; }

    if (editing) {
      await supabase.from('courses').update({ name: form.name, description: form.description || null }).eq('id', editing.id);
    } else {
      await supabase.from('courses').insert({ name: form.name, description: form.description || null, org_id: org?.id });
    }

    setShowModal(false);
    setSaving(false);
    fetchCourses();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Haqiqatan ham bu kursni o\'chirmoqchimisiz?')) return;
    await supabase.from('courses').delete().eq('id', id);
    fetchCourses();
  };

  const viewStudents = async (courseId: string) => {
    if (showStudents === courseId) { setShowStudents(null); return; }
    const { data } = await supabase.from('student_courses').select('students(*)').eq('course_id', courseId);
    setCourseStudents((data ?? []).map((sc: any) => sc.students).filter(Boolean));
    setShowStudents(courseId);
  };

  const colorPalettes = [
    'from-emerald-500 to-teal-600',
    'from-blue-500 to-cyan-600',
    'from-amber-500 to-orange-500',
    'from-rose-500 to-pink-600',
    'from-violet-500 to-purple-600',
    'from-sky-500 to-indigo-600',
  ];

  const inputCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Kurslar</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Jami {courses.length} kurs</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all"
        >
          <Plus className="w-4 h-4" />
          Kurs qo'shish
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <p className="text-slate-400">Hali kurslar yo'q</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course, i) => (
            <div key={course.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden hover:shadow-lg dark:hover:shadow-slate-900/50 transition-shadow">
              <div className={`h-2 bg-gradient-to-r ${colorPalettes[i % colorPalettes.length]}`} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{course.name}</h3>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(course)}
                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {course.description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{course.description}</p>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <Users className="w-4 h-4" />
                    {course.student_count} o'quvchi
                  </div>
                  <button
                    onClick={() => viewStudents(course.id)}
                    className="inline-flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-medium transition-colors"
                  >
                    O'quvchilar
                    <ChevronRight className={`w-4 h-4 transition-transform ${showStudents === course.id ? 'rotate-90' : ''}`} />
                  </button>
                </div>

                {showStudents === course.id && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                    {courseStudents.length === 0 ? (
                      <p className="text-sm text-slate-400">Bu kursda o'quvchilar yo'q</p>
                    ) : (
                      <div className="space-y-2">
                        {courseStudents.map((s) => (
                          <div key={s.id} className="flex items-center gap-2 text-sm">
                            <div className="w-6 h-6 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-full flex items-center justify-center">
                              <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold">{s.full_name[0]}</span>
                            </div>
                            <span className="text-slate-700 dark:text-slate-200">{s.full_name}</span>
                            <span className="text-slate-400 ml-auto">{s.phone}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {editing ? 'Kursni tahrirlash' : 'Yangi kurs'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kurs nomi</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Kurs nomini kiriting" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Tavsif</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Kurs haqida qisqacha" rows={3} className={inputCls + " resize-none"} />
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
