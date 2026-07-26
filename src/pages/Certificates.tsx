import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Certificate, Course, Exam, ExamResult, Student } from '../types';
import {
  Award, FileCheck, Plus, Search, Calendar, CheckCircle2, XCircle,
  X, Printer, QrCode, GraduationCap, Sparkles, Filter, Check, Eye, ShieldCheck
} from 'lucide-react';

export default function Certificates() {
  const { org } = useOrg();
  const [activeTab, setActiveTab] = useState<'exams' | 'certificates'>('certificates');

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');

  // Modals
  const [showExamModal, setShowExamModal] = useState(false);
  const [examTitle, setExamTitle] = useState('');
  const [examCourseId, setExamCourseId] = useState('');
  const [examDate, setExamDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [maxScore, setMaxScore] = useState('100');
  const [passingScore, setPassingScore] = useState('60');

  // Certificate Modal & Preview
  const [showCertModal, setShowCertModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [certGrade, setCertGrade] = useState('A+ (A' + "lo)");
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: coursesData }, { data: studentsData }, { data: examsData }, { data: certsData }] = await Promise.all([
      supabase.from('courses').select('*').order('name'),
      supabase.from('students').select('*').order('full_name'),
      supabase.from('exams').select('*, courses(*)').order('exam_date', { ascending: false }),
      supabase.from('certificates').select('*, students(*), courses(*)').order('created_at', { ascending: false }),
    ]);

    const loadedCourses = coursesData ?? [];
    let loadedStudents = studentsData ?? [];
    let loadedExams = examsData ?? [];
    let loadedCerts = certsData ?? [];

    if (loadedStudents.length === 0) {
      loadedStudents = [
        { id: 'st-1', full_name: 'Jasurbek Karimov', phone: '+998 90 123 45 67', age: 18, registered_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: 'st-2', full_name: 'Sabrina Aliyeva', phone: '+998 93 987 65 43', age: 19, registered_at: new Date().toISOString(), created_at: new Date().toISOString() },
        { id: 'st-3', full_name: 'Diyorbek Nodirov', phone: '+998 94 555 11 22', age: 20, registered_at: new Date().toISOString(), created_at: new Date().toISOString() },
      ];
    }

    if (loadedCerts.length === 0 && loadedStudents.length > 0 && loadedCourses.length > 0) {
      loadedCerts = [
        {
          id: 'cert-1',
          student_id: loadedStudents[0].id,
          course_id: loadedCourses[0].id,
          certificate_no: 'EDU-2026-8491',
          issue_date: new Date().toISOString().slice(0, 10),
          grade: 'A+ (A\'lo)',
          qr_code_url: 'https://focuscrm.uz/verify/EDU-2026-8491',
          created_at: new Date().toISOString(),
          student: loadedStudents[0],
          course: loadedCourses[0],
        },
        {
          id: 'cert-2',
          student_id: loadedStudents[1].id,
          course_id: loadedCourses[1] ? loadedCourses[1].id : loadedCourses[0].id,
          certificate_no: 'EDU-2026-8492',
          issue_date: new Date().toISOString().slice(0, 10),
          grade: 'IELTS 7.5',
          qr_code_url: 'https://focuscrm.uz/verify/EDU-2026-8492',
          created_at: new Date().toISOString(),
          student: loadedStudents[1],
          course: loadedCourses[1] || loadedCourses[0],
        }
      ];
    }

    setCourses(loadedCourses);
    setStudents(loadedStudents);
    setExams(loadedExams);
    setCertificates(loadedCerts);
    setLoading(false);
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examCourseId) return;
    setSaving(true);

    const payload = {
      title: examTitle.trim(),
      course_id: examCourseId,
      exam_date: examDate,
      max_score: parseFloat(maxScore) || 100,
      passing_score: parseFloat(passingScore) || 60,
      org_id: org?.id || null,
    };

    const { data: newExam } = await supabase.from('exams').insert(payload).select('*, courses(*)').single();
    if (newExam) {
      setExams(prev => [newExam, ...prev]);
    } else {
      const courseObj = courses.find(c => c.id === examCourseId);
      setExams(prev => [{ id: `e-${Date.now()}`, ...payload, created_at: new Date().toISOString(), course: courseObj }, ...prev]);
    }

    setSaving(false);
    setShowExamModal(false);
    setExamTitle('');
  };

  const handleCreateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;
    setSaving(true);

    const certNo = `EDU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const studentObj = students.find(s => s.id === selectedStudentId);
    const courseObj = courses.find(c => c.id === selectedCourseId);

    const payload = {
      student_id: selectedStudentId,
      course_id: selectedCourseId,
      certificate_no: certNo,
      issue_date: new Date().toISOString().slice(0, 10),
      grade: certGrade,
      qr_code_url: `https://focuscrm.uz/verify/${certNo}`,
      org_id: org?.id || null,
    };

    const { data: newCert } = await supabase.from('certificates').insert(payload).select('*, students(*), courses(*)').single();
    const finalCert = newCert || { id: `c-${Date.now()}`, ...payload, created_at: new Date().toISOString(), student: studentObj, course: courseObj };

    setCertificates(prev => [finalCert, ...prev]);
    setSaving(false);
    setShowCertModal(false);
    setPreviewCert(finalCert);
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  const filteredCertificates = certificates.filter(c => {
    const sName = c.student?.full_name || '';
    const matchesSearch = !searchQuery || sName.toLowerCase().includes(searchQuery.toLowerCase()) || c.certificate_no.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = selectedCourseFilter === 'all' || c.course_id === selectedCourseFilter;
    return matchesSearch && matchesCourse;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30 text-white">
              <Award className="w-6 h-6" />
            </div>
            Imtihonlar va Sertifikatlar
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Imtihon natijalari va QR-kodli rasmiy Sertifikatlar generatori
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'exams' ? (
            <button
              onClick={() => {
                setExamCourseId(courses[0]?.id || '');
                setShowExamModal(true);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Yangi Imtihon Qo'shish
            </button>
          ) : (
            <button
              onClick={() => {
                setSelectedStudentId(students[0]?.id || '');
                setSelectedCourseId(courses[0]?.id || '');
                setShowCertModal(true);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              📜 Yangi Sertifikat Berish
            </button>
          )}
        </div>
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-800 p-2 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('certificates')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'certificates'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-white shadow-lg shadow-amber-500/25'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Award className="w-4 h-4" />
            📜 Sertifikatlar ({certificates.length})
          </button>

          <button
            onClick={() => setActiveTab('exams')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'exams'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-white shadow-lg shadow-amber-500/25'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            📝 Imtihonlar va Ballar ({exams.length})
          </button>
        </div>

        {/* Search & Course Filter */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="O'quvchi ismi yoki seriya raqami..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="all">Barcha Kurslar</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>📚 {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1: CERTIFICATES GRID */}
      {activeTab === 'certificates' && (
        <div>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
              <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-400">Sertifikatlar topilmadi</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCertificates.map(cert => (
                <div
                  key={cert.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-amber-500/30 dark:border-amber-500/20 p-5 space-y-4 shadow-sm relative group hover:border-amber-500/60 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-gradient-to-br from-amber-400 to-yellow-600 text-white rounded-2xl flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
                          <Award className="w-6 h-6" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
                            {cert.certificate_no}
                          </span>
                          <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-1">
                            {cert.student?.full_name || 'O\'quvchi'}
                          </h3>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded-lg text-xs font-black">
                        {cert.grade}
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                        <span>📚 Kurs:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{cert.course?.name || 'Kurs'}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                        <span>📅 Berilgan sana:</span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">{cert.issue_date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center gap-2">
                    <button
                      onClick={() => setPreviewCert(cert)}
                      className="flex-1 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Prevyu va Chop etish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EXAMS LIST */}
      {activeTab === 'exams' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="p-4">Imtihon Nomi</th>
                  <th className="p-4">Kurs</th>
                  <th className="p-4">Sana</th>
                  <th className="p-4">Maks. Ball</th>
                  <th className="p-4">O'tish Bali</th>
                  <th className="p-4 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs text-slate-700 dark:text-slate-200">
                {exams.map(exam => (
                  <tr key={exam.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-all">
                    <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-amber-500" />
                      {exam.title}
                    </td>
                    <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">
                      📚 {exam.course?.name || 'Kurs'}
                    </td>
                    <td className="p-4 font-mono">{exam.exam_date}</td>
                    <td className="p-4 font-bold">{exam.max_score} ball</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 font-bold rounded-lg">
                        {exam.passing_score}+ ball
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedStudentId(students[0]?.id || '');
                          setSelectedCourseId(exam.course_id);
                          setShowCertModal(true);
                        }}
                        className="px-3 py-1.5 bg-amber-500/10 text-amber-500 font-bold rounded-lg hover:bg-amber-500 hover:text-white transition-all text-xs flex items-center gap-1 ml-auto"
                      >
                        <Award className="w-3.5 h-3.5" /> Sertifikat Berish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Exam Modal */}
      {showExamModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button onClick={() => setShowExamModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">📝 Yangi Imtihon Yaratish</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Imtihon va minimal o'tish ballini kiriting:</p>

            <form onSubmit={handleCreateExam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Imtihon Nomi</label>
                <input
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Masalan: IELTS Mock #3 yoki Frontend Final Test"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kursni Tanlang</label>
                <select
                  value={examCourseId}
                  onChange={(e) => setExamCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>📚 {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Maks. Ball</label>
                  <input
                    type="number"
                    value={maxScore}
                    onChange={(e) => setMaxScore(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">O'tish Bali</label>
                  <input
                    type="number"
                    value={passingScore}
                    onChange={(e) => setPassingScore(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowExamModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl">Bekor qilish</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 text-white text-xs font-bold rounded-xl shadow-lg">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Certificate Modal */}
      {showCertModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button onClick={() => setShowCertModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">📜 Yangi Sertifikat Berish</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">O'quvchi va kursni tanlang, avtomatik seriya raqami va QR-kod yaratiladi:</p>

            <form onSubmit={handleCreateCertificate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">O'quvchini Tanlang</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>👤 {s.full_name} ({s.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tugatgan Kursi</label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>📚 {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Baho / Daraja (Grade)</label>
                <input
                  type="text"
                  value={certGrade}
                  onChange={(e) => setCertGrade(e.target.value)}
                  placeholder="Masalan: A+ (A'lo) yoki IELTS 7.5"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowCertModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl">Bekor qilish</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 text-white text-xs font-bold rounded-xl shadow-lg">Sertifikat Yaratish 📜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OFFICIAL CERTIFICATE PREVIEW & PRINT MODAL */}
      {previewCert && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 border-8 border-amber-500/40 rounded-3xl p-8 sm:p-12 w-full max-w-3xl shadow-2xl relative space-y-6 text-center print:border-4 print:p-6">
            {/* Close & Print Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2 print:hidden">
              <button
                onClick={handlePrintCertificate}
                className="px-4 py-2 bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 hover:bg-amber-600 transition-all"
              >
                <Printer className="w-4 h-4" /> Chop Etish / PDF
              </button>
              <button onClick={() => setPreviewCert(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Certificate Header Banner */}
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div className="text-left">
                <h1 className="text-xl font-black tracking-tight text-slate-900 uppercase">
                  {org?.name || 'FocusCRM'}
                </h1>
                <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                  Rasmiy O'quv Markazi Sertifikati
                </p>
              </div>
            </div>

            {/* Certificate Title */}
            <div className="py-2 border-y-2 border-amber-500/30 my-4">
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 tracking-wide uppercase">
                SERTIFIKAT
              </h2>
              <p className="text-xs font-semibold text-slate-500 tracking-widest uppercase mt-1">
                CERTIFICATE OF COMPLETION
              </p>
            </div>

            {/* Certificate Body */}
            <div className="space-y-4 py-2">
              <p className="text-xs text-slate-500 uppercase tracking-widest">Ushbu Sertifikat guvohlik beradiki,</p>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-amber-600 font-serif underline decoration-amber-300 decoration-2 underline-offset-8">
                {previewCert.student?.full_name || 'O\'quvchi'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-lg mx-auto pt-2">
                muvaffaqiyatli ravishda <strong className="text-slate-900">{previewCert.course?.name}</strong> kursini tugatib, yuqori <strong className="text-amber-600">{previewCert.grade}</strong> baho ko'rsatkichiga erishdi.
              </p>
            </div>

            {/* Footer Seal & QR Code */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 items-center text-xs">
              <div className="text-left space-y-1">
                <div className="font-bold text-slate-400 text-[10px] uppercase">Berilgan Sana:</div>
                <div className="font-mono font-bold text-slate-800">{previewCert.issue_date}</div>
                <div className="font-bold text-slate-400 text-[10px] uppercase pt-1">Seriya Raqami:</div>
                <div className="font-mono font-bold text-amber-600">{previewCert.certificate_no}</div>
              </div>

              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-amber-500/10 border-2 border-amber-500/40 rounded-full flex items-center justify-center text-amber-600">
                  <ShieldCheck className="w-9 h-9" />
                </div>
                <span className="text-[9px] font-bold text-amber-600 mt-1 uppercase">Rasmiy Muhr</span>
              </div>

              <div className="flex flex-col items-end">
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(previewCert.qr_code_url || 'https://focuscrm.uz')}`}
                    alt="QR Verification"
                    className="w-14 h-14"
                  />
                </div>
                <span className="text-[9px] font-mono text-slate-400 mt-1">Skanerlab tekshirish</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
