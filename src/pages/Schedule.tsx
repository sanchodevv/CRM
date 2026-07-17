import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Room, ScheduleEntry } from '../types';
import { Plus, Pencil, Trash2, X, AlertTriangle, MapPin } from 'lucide-react';

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

interface Collision { entry1: ScheduleEntry; entry2: ScheduleEntry; room: Room; day: number; }

export default function Schedule() {
  const { org } = useOrg();

  const [courses, setCourses] = useState<Course[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(() => { const t = new Date().getDay(); return t === 0 ? 6 : t - 1; });
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ScheduleEntry | null>(null);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [collisions, setCollisions] = useState<Collision[]>([]);
  const [showCollisions, setShowCollisions] = useState(false);

  const [form, setForm] = useState({ course_id: '', room_id: '', day_of_week: 0, start_time: '09:00', end_time: '10:00', teacher_name: '' });
  const [roomForm, setRoomForm] = useState({ name: '', capacity: '20' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: courseData }, { data: roomData }, { data: scheduleData }] = await Promise.all([
      supabase.from('courses').select('*').order('name'),
      supabase.from('rooms').select('*').order('name'),
      supabase.from('schedule').select('*, courses(*), rooms(*)').order('day_of_week').order('start_time')
    ]);
    setCourses(courseData ?? []);
    setRooms(roomData ?? []);
    setSchedule(scheduleData ?? []);
    setLoading(false);
    detectCollisions(scheduleData ?? [], roomData ?? []);
  };

  const detectCollisions = (entries: ScheduleEntry[], roomsList: Room[]) => {
    const cols: Collision[] = [];
    const byRoomAndDay = new Map<string, ScheduleEntry[]>();
    for (const entry of entries) {
      const key = `${entry.room_id}-${entry.day_of_week}`;
      const list = byRoomAndDay.get(key) ?? [];
      list.push(entry);
      byRoomAndDay.set(key, list);
    }
    for (const [, entries] of byRoomAndDay) {
      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          const e1 = entries[i], e2 = entries[j];
          if (e1.start_time < e2.end_time && e2.start_time < e1.end_time) {
            cols.push({ entry1: e1, entry2: e2, room: roomsList.find(r => r.id === e1.room_id)!, day: e1.day_of_week });
          }
        }
      }
    }
    setCollisions(cols);
  };

  const openAddSchedule = () => {
    setEditing(null);
    setForm({ course_id: courses[0]?.id ?? '', room_id: rooms[0]?.id ?? '', day_of_week: selectedDay, start_time: '09:00', end_time: '10:00', teacher_name: '' });
    setShowModal(true);
  };

  const openEditSchedule = (entry: ScheduleEntry) => {
    setEditing(entry);
    setForm({ course_id: entry.course_id, room_id: entry.room_id, day_of_week: entry.day_of_week, start_time: entry.start_time, end_time: entry.end_time, teacher_name: entry.teacher_name ?? '' });
    setShowModal(true);
  };

  const openAddRoom = () => { setEditingRoom(null); setRoomForm({ name: '', capacity: '20' }); setShowRoomModal(true); };
  const openEditRoom = (room: Room) => { setEditingRoom(room); setRoomForm({ name: room.name, capacity: String(room.capacity) }); setShowRoomModal(true); };

  const handleSaveSchedule = async () => {
    setSaving(true);
    const data = { course_id: form.course_id, room_id: form.room_id, day_of_week: parseInt(String(form.day_of_week)), start_time: form.start_time, end_time: form.end_time, teacher_name: form.teacher_name || null, org_id: org?.id };
    if (editing) {
      await supabase.from('schedule').update(data).eq('id', editing.id);
    } else {
      await supabase.from('schedule').insert(data);
    }
    setSaving(false);
    setShowModal(false);
    fetchData();
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Bu dars jadvalini o'chirmoqchimisiz?")) return;
    await supabase.from('schedule').delete().eq('id', id);
    fetchData();
  };

  const handleSaveRoom = async () => {
    setSaving(true);
    const data = { name: roomForm.name, capacity: parseInt(roomForm.capacity), org_id: org?.id };
    if (editingRoom) { await supabase.from('rooms').update(data).eq('id', editingRoom.id); }
    else { await supabase.from('rooms').insert(data); }
    setSaving(false);
    setShowRoomModal(false);
    fetchData();
  };

  const handleDeleteRoom = async (id: string) => {
    if (!confirm("Bu xonani o'chirmoqchimisiz?")) return;
    await supabase.from('rooms').delete().eq('id', id);
    fetchData();
  };

  const getEntriesForSlot = (roomId: string, time: string) => schedule.filter(e => e.room_id === roomId && e.day_of_week === selectedDay && e.start_time <= time && e.end_time > time);
  const getEntryStart = (roomId: string, time: string) => schedule.find(e => e.room_id === roomId && e.day_of_week === selectedDay && e.start_time === time) || null;
  const getDuration = (start: string, end: string) => { const [sh, sm] = start.split(':').map(Number); const [eh, em] = end.split(':').map(Number); return (eh * 60 + em - sh * 60 - sm) / 60; };
  const hasCollision = (entry: ScheduleEntry) => collisions.some(c => c.entry1.id === entry.id || c.entry2.id === entry.id);

  const daySchedule = schedule.filter(e => e.day_of_week === selectedDay);

  const selectCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";
  const inputCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";

  const ModalFooter = ({ onClose, onSave, disabled }: { onClose: () => void; onSave: () => void; disabled?: boolean }) => (
    <div className="flex gap-3 p-6 border-t border-slate-100 dark:border-slate-700">
      <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Bekor qilish</button>
      <button onClick={onSave} disabled={saving || disabled} className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all disabled:opacity-50">
        {saving ? 'Saqlanmoqda...' : 'Saqlash'}
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Darslar jadvali</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Xonalar bandligini rejalashtirish</p>
        </div>
        <div className="flex gap-2">
          {collisions.length > 0 && (
            <button onClick={() => setShowCollisions(true)} className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium rounded-xl hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors">
              <AlertTriangle className="w-4 h-4" />{collisions.length} kolliziya
            </button>
          )}
          <button onClick={openAddRoom} className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <MapPin className="w-4 h-4" />Xona qo'shish
          </button>
          <button onClick={openAddSchedule} className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all">
            <Plus className="w-4 h-4" />Dars qo'shish
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-2 flex flex-wrap gap-1">
        {DAYS.map((day, i) => (
          <button
            key={i}
            onClick={() => setSelectedDay(i)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedDay === i ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
          >
            {day}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
          <MapPin className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 mb-4">Xonalar mavjud emas</p>
          <button onClick={openAddRoom} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white font-medium rounded-xl hover:bg-emerald-600 transition-colors">
            <Plus className="w-4 h-4" />Xona qo'shish
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  <th className="w-20 px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-left">Vaqt</th>
                  {rooms.map(room => (
                    <th key={room.id} className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
                      <div>{room.name}</div>
                      <div className="text-slate-400 dark:text-slate-500 font-normal mt-0.5">{room.capacity} o'quvchi</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((time, timeIdx) => (
                  <tr key={time} className="border-b border-slate-50 dark:border-slate-700/50">
                    <td className="px-4 py-2 text-sm text-slate-500 dark:text-slate-400 font-medium">{time}</td>
                    {rooms.map(room => {
                      const entry = getEntryStart(room.id, time);
                      if (entry) {
                        const duration = getDuration(entry.start_time, entry.end_time);
                        const isCollision = hasCollision(entry);
                        return (
                          <td key={room.id} className="px-2 py-1" rowSpan={Math.round(duration)}>
                            <div className={`relative p-3 rounded-xl text-white h-full ${isCollision ? 'bg-gradient-to-br from-red-500 to-red-600 ring-2 ring-red-300' : 'bg-gradient-to-br from-emerald-500 to-teal-600'}`}>
                              {isCollision && <AlertTriangle className="absolute top-2 right-2 w-4 h-4 text-red-100" />}
                              <div className="font-medium text-sm truncate">{entry.course?.name}</div>
                              <div className="text-xs opacity-80 mt-1">{entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}</div>
                              {entry.teacher_name && <div className="text-xs opacity-70 mt-1 truncate">{entry.teacher_name}</div>}
                              <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 hover:opacity-100 transition-opacity">
                                <button onClick={(e) => { e.stopPropagation(); openEditSchedule(entry); }} className="p-1 bg-white/20 rounded hover:bg-white/30 transition-colors">
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteSchedule(entry.id); }} className="p-1 bg-white/20 rounded hover:bg-white/30 transition-colors">
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </td>
                        );
                      }
                      const covered = getEntriesForSlot(room.id, time).length > 0 && getEntryStart(room.id, time) === null;
                      if (covered) return null;
                      return (
                        <td key={room.id} className="px-2 py-1">
                          <button
                            onClick={() => { setForm({ course_id: courses[0]?.id ?? '', room_id: room.id, day_of_week: selectedDay, start_time: time, end_time: TIME_SLOTS[timeIdx + 1] ?? '21:00', teacher_name: '' }); setShowModal(true); }}
                            className="w-full h-10 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg text-slate-300 dark:text-slate-600 hover:border-emerald-300 dark:hover:border-emerald-600 hover:text-emerald-400 dark:hover:text-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-all flex items-center justify-center"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {daySchedule.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{DAYS[selectedDay]} darslari ({daySchedule.length} ta)</h3>
          <div className="flex flex-wrap gap-2">
            {daySchedule.map(entry => (
              <div key={entry.id} className={`px-3 py-2 rounded-lg text-sm ${hasCollision(entry) ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
                <span className="font-medium">{entry.course?.name}</span>
                <span className="text-slate-400 mx-2">|</span>
                <span>{entry.room?.name}</span>
                <span className="text-slate-400 mx-2">|</span>
                <span>{entry.start_time.slice(0, 5)}-{entry.end_time.slice(0, 5)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Xonalar</h3>
        <div className="flex flex-wrap gap-3">
          {rooms.map(room => (
            <div key={room.id} className="flex items-center gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl group">
              <MapPin className="w-4 h-4 text-slate-400" />
              <div>
                <p className="font-medium text-slate-700 dark:text-slate-200">{room.name}</p>
                <p className="text-xs text-slate-400">{room.capacity} o'rin</p>
              </div>
              <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEditRoom(room)} className="p-1 text-slate-400 hover:text-emerald-600 rounded"><Pencil className="w-3 h-3" /></button>
                <button onClick={() => handleDeleteRoom(room.id)} className="p-1 text-slate-400 hover:text-red-600 rounded"><Trash2 className="w-3 h-3" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{editing ? 'Darsni tahrirlash' : 'Yangi dars'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kurs</label>
                <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} className={selectCls}>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Xona</label>
                <select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })} className={selectCls}>
                  {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kun</label>
                <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: parseInt(e.target.value) })} className={selectCls}>
                  {DAYS.map((day, i) => <option key={i} value={i}>{day}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Boshlanish</label>
                  <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Tugash</label>
                  <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">O'qituvchi (ixtiyoriy)</label>
                <input type="text" value={form.teacher_name} onChange={(e) => setForm({ ...form, teacher_name: e.target.value })} placeholder="O'qituvchi ismi" className={inputCls} />
              </div>
            </div>
            <ModalFooter onClose={() => setShowModal(false)} onSave={handleSaveSchedule} />
          </div>
        </div>
      )}

      {/* Room Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowRoomModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{editingRoom ? 'Xonani tahrirlash' : 'Yangi xona'}</h3>
              <button onClick={() => setShowRoomModal(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Xona nomi</label>
                <input type="text" value={roomForm.name} onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })} placeholder="Masalan: 1-xona" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sig'imi</label>
                <input type="number" value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} placeholder="20" min="1" className={inputCls} />
              </div>
            </div>
            <ModalFooter onClose={() => setShowRoomModal(false)} onSave={handleSaveRoom} disabled={!roomForm.name} />
          </div>
        </div>
      )}

      {/* Collisions Modal */}
      {showCollisions && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowCollisions(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Kolliziyalar</h3>
              </div>
              <button onClick={() => setShowCollisions(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="overflow-y-auto max-h-[calc(80vh-80px)] p-6">
              {collisions.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Kolliziyalar yo'q</p>
              ) : (
                <div className="space-y-4">
                  {collisions.map((c, i) => (
                    <div key={i} className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800/50">
                      <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-medium mb-2">
                        <MapPin className="w-4 h-4" />{c.room?.name} - {DAYS[c.day]}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-700 dark:text-slate-200">{c.entry1.course?.name}</span>
                          <span className="text-slate-500 dark:text-slate-400">{c.entry1.start_time.slice(0, 5)}-{c.entry1.end_time.slice(0, 5)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-700 dark:text-slate-200">{c.entry2.course?.name}</span>
                          <span className="text-slate-500 dark:text-slate-400">{c.entry2.start_time.slice(0, 5)}-{c.entry2.end_time.slice(0, 5)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
