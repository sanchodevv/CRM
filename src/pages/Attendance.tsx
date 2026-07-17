import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Student, AttendanceRecord } from '../types';
import { Calendar, Check, X, ChevronLeft, ChevronRight, Save } from 'lucide-react';

export default function Attendance() {
  const { org } = useOrg();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Map<string, boolean>>(new Map());
  const [existingAttendance, setExistingAttendance] = useState<Map<string, string>>(new Map());
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetchCourses(); }, []);
  useEffect(() => { if (selectedCourse) fetchStudentsAndAttendance(); }, [selectedCourse, date]);

  const fetchCourses = async () => {
    const { data } = await supabase.from('courses').select('*').order('name');
    setCourses(data ?? []);
    if (data && data.length > 0) setSelectedCourse(data[0].id);
    setLoading(false);
  };

  const fetchStudentsAndAttendance = async () => {
    setLoading(true);
    const { data: scData } = await supabase.from('student_courses').select('students(*)').eq('course_id', selectedCourse);
    const studentList = (scData ?? []).map((sc: any) => sc.students).filter(Boolean);
    setStudents(studentList);

    const { data: attData } = await supabase.from('attendance').select('*').eq('course_id', selectedCourse).eq('date', date);
    const attMap = new Map<string, boolean>();
    const existingMap = new Map<string, string>();
    for (const a of attData ?? []) {
      attMap.set(a.student_id, a.present);
      existingMap.set(a.student_id, a.id);
    }
    setAttendance(attMap);
    setExistingAttendance(existingMap);
    setLoading(false);
  };

  const toggleAttendance = (studentId: string) => {
    setAttendance(prev => { const next = new Map(prev); next.set(studentId, !next.get(studentId)); return next; });
    setSaved(false);
  };

  const markAll = (present: boolean) => {
    setAttendance(prev => { const next = new Map(prev); students.forEach(s => next.set(s.id, present)); return next; });
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const upserts = [];
    for (const student of students) {
      const present = attendance.get(student.id) ?? false;
      const existingId = existingAttendance.get(student.id);
      if (existingId) {
        upserts.push(supabase.from('attendance').update({ present }).eq('id', existingId));
      } else {
        upserts.push(supabase.from('attendance').insert({ student_id: student.id, course_id: selectedCourse, date, present, org_id: org?.id }));
      }
    }
    await Promise.all(upserts);
    setSaving(false);
    setSaved(true);
    fetchStudentsAndAttendance();
  };

  const fetchHistory = async () => {
    if (!selectedCourse) return;
    const { data } = await supabase.from('attendance').select('*, students(full_name)').eq('course_id', selectedCourse).order('date', { ascending: false }).order('student_id').limit(200);
    setHistory(data ?? []);
    setShowHistory(true);
  };

  const changeDate = (delta: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    setDate(d.toISOString().split('T')[0]);
    setSaved(false);
  };

  const presentCount = Array.from(attendance.values()).filter(Boolean).length;
  const totalCount = students.length;
  const selectedCourseObj = courses.find(c => c.id === selectedCourse);

  const historyByDate = new Map<string, AttendanceRecord[]>();
  for (const h of history) {
    const list = historyByDate.get(h.date) ?? [];
    list.push(h);
    historyByDate.set(h.date, list);
  }

  const selectCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";
  const inputCls = "flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Davomat</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Dars davomatini belgilash</p>
        </div>
        <button
          onClick={fetchHistory}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          Davomat tarixi
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kurs</label>
            <select value={selectedCourse} onChange={(e) => { setSelectedCourse(e.target.value); setSaved(false); }} className={selectCls}>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sana</label>
            <div className="flex items-center gap-2">
              <button onClick={() => changeDate(-1)} className="p-2 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setSaved(false); }} className={inputCls} />
              <button onClick={() => changeDate(1)} className="p-2 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : !selectedCourse ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <p className="text-slate-400">Kurs tanlang</p>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <p className="text-slate-400">Bu kursda o'quvchilar yo'q</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-4 py-2 rounded-xl text-sm font-medium">Kelgan: {presentCount}</div>
            <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-2 rounded-xl text-sm font-medium">Kelmagan: {totalCount - presentCount}</div>
            <div className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl text-sm font-medium">Jami: {totalCount}</div>
            <div className="ml-auto flex gap-2">
              <button onClick={() => markAll(true)} className="px-4 py-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors">Hammasi keldi</button>
              <button onClick={() => markAll(false)} className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors">Hammasi kelmadi</button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
            <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {students.map((student, i) => {
                const present = attendance.get(student.id) ?? false;
                return (
                  <div
                    key={student.id}
                    className={`flex items-center justify-between px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors ${present ? 'bg-emerald-50/30 dark:bg-emerald-900/10' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{student.full_name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{student.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAttendance(student.id)}
                        className={`relative w-14 h-7 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${present ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-transform duration-200 ${present ? 'translate-x-7' : 'translate-x-0'}`} />
                      </button>
                      <span className={`text-sm font-medium w-20 text-right ${present ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                        {present ? 'Keldi' : 'Kelmadi'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-6 py-3 font-medium rounded-xl shadow-lg transition-all disabled:opacity-50 ${saved ? 'bg-emerald-600 text-white shadow-emerald-500/25' : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/25 hover:shadow-emerald-500/40'}`}
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saqlanmoqda...' : saved ? 'Saqlandi' : 'Saqlash'}
            </button>
          </div>
        </>
      )}

      {showHistory && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowHistory(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Davomat tarixi</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedCourseObj?.name}</p>
              </div>
              <button onClick={() => setShowHistory(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[calc(80vh-80px)] p-6">
              {history.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Davomat yozuvlari yo'q</p>
              ) : (
                <div className="space-y-6">
                  {Array.from(historyByDate.entries()).map(([date, records]) => {
                    const dateObj = new Date(date + 'T00:00:00');
                    const presentCount = records.filter(r => r.present).length;
                    return (
                      <div key={date}>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-slate-900 dark:text-white">
                            {dateObj.toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </h4>
                          <span className="text-sm text-slate-500 dark:text-slate-400">{presentCount}/{records.length} keldi</span>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl overflow-hidden">
                          {records.map((r) => (
                            <div key={r.id} className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                              <span className="text-sm text-slate-700 dark:text-slate-200">{(r.student as any)?.full_name ?? 'Noma\'lum'}</span>
                              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${r.present ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'}`}>
                                {r.present ? 'Keldi' : 'Kelmadi'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
