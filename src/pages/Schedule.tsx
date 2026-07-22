import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useOrg } from '../hooks/useOrg';
import { Course, Room, ScheduleEntry } from '../types';
import {
  Plus, Pencil, Trash2, X, AlertTriangle, MapPin, Calendar as CalendarIcon,
  Clock, Search, Filter, Grid, List, LayoutGrid, Check, User, Sparkles
} from 'lucide-react';

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
];

interface Collision {
  entry1: ScheduleEntry;
  entry2: ScheduleEntry;
  room: Room;
  day: number;
}

export default function Schedule() {
  const { org } = useOrg();

  const [courses, setCourses] = useState<Course[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // View state: 'grid' (Daily room grid), 'weekly' (7-day calendar), 'list' (Filterable list)
  const [viewMode, setViewMode] = useState<'grid' | 'weekly' | 'list'>('grid');
  const [selectedDay, setSelectedDay] = useState(() => {
    const t = new Date().getDay();
    return t === 0 ? 6 : t - 1;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterRoom, setFilterRoom] = useState<string>('all');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ScheduleEntry | null>(null);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [collisions, setCollisions] = useState<Collision[]>([]);
  const [showCollisionsModal, setShowCollisionsModal] = useState(false);

  // Form states
  const [form, setForm] = useState({
    course_id: '',
    room_id: '',
    day_of_week: 0,
    start_time: '09:00',
    end_time: '10:30',
    teacher_name: '',
  });

  const [roomForm, setRoomForm] = useState({ name: '', capacity: '20' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: courseData }, { data: roomData }, { data: scheduleData }, { data: teacherData }] = await Promise.all([
      supabase.from('courses').select('*').order('name'),
      supabase.from('rooms').select('*').order('name'),
      supabase.from('schedule').select('*, courses(*), rooms(*)').order('day_of_week').order('start_time'),
      supabase.from('teachers').select('*').order('full_name')
    ]);

    const loadedCourses = courseData ?? [];
    const loadedRooms = roomData ?? [];
    let loadedTeachers = teacherData ?? [];

    if (loadedTeachers.length === 0) {
      loadedTeachers = [
        { id: 't-1', full_name: 'Anvar Salimov', phone: '+998 90 111 22 33', subject: 'Ingliz tili' },
        { id: 't-2', full_name: 'Malika Rustamova', phone: '+998 93 444 55 66', subject: 'Frontend' },
        { id: 't-3', full_name: 'Sirojiddin Alimov', phone: '+998 94 777 88 99', subject: 'Matematika' },
      ];
    }

    const mappedSchedule: ScheduleEntry[] = (scheduleData ?? []).map((s: any) => {
      const courseObj = s.courses || s.course || loadedCourses.find(c => c.id === s.course_id);
      const roomObj = s.rooms || s.room || loadedRooms.find(r => r.id === s.room_id);
      return {
        ...s,
        course: courseObj,
        room: roomObj,
      };
    });

    setCourses(loadedCourses);
    setRooms(loadedRooms);
    setTeachers(loadedTeachers);
    setSchedule(mappedSchedule);
    setLoading(false);
    detectCollisions(mappedSchedule, loadedRooms);
  };

  const getCourseName = (entry: ScheduleEntry) => {
    if (entry.course?.name) return entry.course.name;
    const plural = (entry as any).courses;
    if (plural && plural.name) return plural.name;
    const found = courses.find(c => c.id === entry.course_id);
    if (found?.name) return found.name;
    return 'Kurs';
  };

  const getRoomName = (entry: ScheduleEntry) => {
    if (entry.room?.name) return entry.room.name;
    const plural = (entry as any).rooms;
    if (plural && plural.name) return plural.name;
    const found = rooms.find(r => r.id === entry.room_id);
    if (found?.name) return found.name;
    return 'Xona';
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
            cols.push({
              entry1: e1,
              entry2: e2,
              room: roomsList.find(r => r.id === e1.room_id) || { id: e1.room_id, name: 'Xona', capacity: 20, created_at: '' },
              day: e1.day_of_week
            });
          }
        }
      }
    }
    setCollisions(cols);
  };

  const openAddSchedule = (defaultRoomId?: string, defaultTime?: string) => {
    setEditing(null);
    setForm({
      course_id: courses[0]?.id ?? '',
      room_id: defaultRoomId || rooms[0]?.id || '',
      day_of_week: selectedDay,
      start_time: defaultTime || '09:00',
      end_time: defaultTime ? addHoursToTime(defaultTime, 1.5) : '10:30',
      teacher_name: '',
    });
    setShowModal(true);
  };

  const addHoursToTime = (timeStr: string, hoursToAdd: number) => {
    const [h, m] = timeStr.split(':').map(Number);
    const totalMinutes = h * 60 + m + hoursToAdd * 60;
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = totalMinutes % 60;
    return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
  };

  const openEditSchedule = (entry: ScheduleEntry) => {
    setEditing(entry);
    setForm({
      course_id: entry.course_id,
      room_id: entry.room_id,
      day_of_week: entry.day_of_week,
      start_time: entry.start_time.slice(0, 5),
      end_time: entry.end_time.slice(0, 5),
      teacher_name: entry.teacher_name ?? '',
    });
    setShowModal(true);
  };

  const openAddRoom = () => {
    setEditingRoom(null);
    setRoomForm({ name: '', capacity: '20' });
    setShowRoomModal(true);
  };

  const openEditRoom = (room: Room) => {
    setEditingRoom(room);
    setRoomForm({ name: room.name, capacity: String(room.capacity) });
    setShowRoomModal(true);
  };

  const handleSaveSchedule = async () => {
    setSaving(true);
    const payload = {
      course_id: form.course_id,
      room_id: form.room_id,
      day_of_week: parseInt(String(form.day_of_week)),
      start_time: form.start_time,
      end_time: form.end_time,
      teacher_name: form.teacher_name || null,
      org_id: org?.id
    };

    if (editing) {
      await supabase.from('schedule').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('schedule').insert(payload);
    }
    setSaving(false);
    setShowModal(false);
    fetchData();
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Ushbu dars jadvalini o'chirmoqchimisiz?")) return;
    await supabase.from('schedule').delete().eq('id', id);
    fetchData();
  };

  const handleSaveRoom = async () => {
    setSaving(true);
    const payload = { name: roomForm.name, capacity: parseInt(roomForm.capacity), org_id: org?.id };
    if (editingRoom) {
      await supabase.from('schedule').select(); // Trigger touch
      await supabase.from('rooms').update(payload).eq('id', editingRoom.id);
    } else {
      await supabase.from('rooms').insert(payload);
    }
    setSaving(false);
    setShowRoomModal(false);
    fetchData();
  };

  const handleDeleteRoom = async (id: string) => {
    if (!confirm("Ushbu xonani o'chirmoqchimisiz?")) return;
    await supabase.from('rooms').delete().eq('id', id);
    fetchData();
  };

  const hasCollision = (entry: ScheduleEntry) => {
    return collisions.some(c => c.entry1.id === entry.id || c.entry2.id === entry.id);
  };

  // Filtered schedules for search and room filter
  const filteredSchedule = schedule.filter(e => {
    const courseName = getCourseName(e);
    const roomName = getRoomName(e);
    const matchSearch = !searchQuery ||
      courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.teacher_name && e.teacher_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      roomName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchRoom = filterRoom === 'all' || e.room_id === filterRoom;
    return matchSearch && matchRoom;
  });

  const daySchedule = filteredSchedule.filter(e => e.day_of_week === selectedDay);

  const selectCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";
  const inputCls = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white bg-white dark:bg-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all";

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-emerald-500" />
            Darslar Jadvali
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            O'quv markaz xonalari va darslar jadvalini qulay boshqarish
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {collisions.length > 0 && (
            <button
              onClick={() => setShowCollisionsModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl hover:bg-red-500/20 transition-all"
            >
              <AlertTriangle className="w-4 h-4 animate-bounce" />
              {collisions.length} ta kolliziya!
            </button>
          )}

          <button
            onClick={openAddRoom}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
          >
            <MapPin className="w-4 h-4 text-slate-400" />
            Xona Qo'shish
          </button>

          <button
            onClick={() => openAddSchedule()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all"
          >
            <Plus className="w-4 h-4" />
            Yangi Dars Qo'shish
          </button>
        </div>
      </div>

      {/* Control Bar: View Mode Switcher + Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* View Switcher */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Kunlik Xonalar (Grid)
          </button>
          <button
            onClick={() => setViewMode('weekly')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'weekly'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            Haftalik Kalendar
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4" />
            Ro'yxat
          </button>
        </div>

        {/* Filter inputs */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Dars, o'qituvchi yoki xonani qidirish..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            value={filterRoom}
            onChange={(e) => setFilterRoom(e.target.value)}
            className="py-2 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">Barcha xonalar</option>
            {rooms.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* VIEW 1: DAILY ROOM GRID */}
      {viewMode === 'grid' && (
        <div className="space-y-4">
          {/* Days selector */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-2 flex flex-wrap gap-1">
            {DAYS.map((day, i) => {
              const dayCount = filteredSchedule.filter(e => e.day_of_week === i).length;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDay(i)}
                  className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                    selectedDay === i
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{day}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedDay === i ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}>
                    {dayCount} dars
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grid Layout */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-12 text-center">
              <MapPin className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 mb-4">Xonalar kiritilmagan</p>
              <button
                onClick={openAddRoom}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl"
              >
                <Plus className="w-4 h-4" /> Xona Qo'shish
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {rooms
                .filter(r => filterRoom === 'all' || r.id === filterRoom)
                .map(room => {
                  const roomClasses = daySchedule.filter(e => e.room_id === room.id);
                  return (
                    <div
                      key={room.id}
                      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-4 space-y-3 flex flex-col justify-between"
                    >
                      <div>
                        {/* Room Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                              <MapPin className="w-4 h-4 text-emerald-500" />
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{room.name}</h4>
                              <p className="text-[11px] text-slate-400">{room.capacity} ta o'quvchi sig'imi</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full text-slate-500 dark:text-slate-400">
                            {roomClasses.length} dars
                          </span>
                        </div>

                        {/* Room Schedule Cards */}
                        <div className="space-y-2.5 mt-3">
                          {roomClasses.length === 0 ? (
                            <div className="py-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                              Bu xona bugun bo'sh
                            </div>
                          ) : (
                            roomClasses.map(entry => {
                              const isCollision = hasCollision(entry);
                              return (
                                <div
                                  key={entry.id}
                                  className={`p-3 rounded-xl border transition-all relative group ${
                                    isCollision
                                      ? 'bg-red-500/10 border-red-500/40 text-red-300'
                                      : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200/60 dark:border-slate-700'
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}
                                    </span>
                                    {isCollision && (
                                      <span className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded flex items-center gap-1">
                                        <AlertTriangle className="w-3 h-3" /> Ziddiyat!
                                      </span>
                                    )}
                                  </div>

                                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                                    {getCourseName(entry)}
                                  </div>

                                  {entry.teacher_name && (
                                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                                      <User className="w-3 h-3 text-slate-400" />
                                      {entry.teacher_name}
                                    </div>
                                  )}

                                  {/* Quick Action buttons */}
                                  <div className="mt-2 pt-2 border-t border-slate-200/50 dark:border-slate-600/50 flex justify-end gap-2">
                                    <button
                                      onClick={() => openEditSchedule(entry)}
                                      className="p-1 text-slate-400 hover:text-emerald-500 rounded transition-colors"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSchedule(entry.id)}
                                      className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Add Lesson to Room button */}
                      <button
                        onClick={() => openAddSchedule(room.id)}
                        className="w-full py-2 mt-3 border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:text-emerald-500 hover:border-emerald-500 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Dars qo'shish
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: WEEKLY CALENDAR OVERVIEW */}
      {viewMode === 'weekly' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6 overflow-x-auto">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4 min-w-[900px]">
            {DAYS.map((dayName, dayIdx) => {
              const dayEntries = filteredSchedule.filter(e => e.day_of_week === dayIdx);
              const isToday = selectedDay === dayIdx;
              return (
                <div
                  key={dayIdx}
                  className={`rounded-2xl border p-3 flex flex-col justify-between ${
                    isToday
                      ? 'bg-emerald-500/5 border-emerald-500/40 ring-2 ring-emerald-500/20'
                      : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700/60 mb-2">
                      <span className={`text-xs font-bold ${isToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {dayName}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                        {dayEntries.length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {dayEntries.length === 0 ? (
                        <div className="py-4 text-center text-[11px] text-slate-400">Bo'sh</div>
                      ) : (
                        dayEntries.map(entry => (
                          <div
                            key={entry.id}
                            onClick={() => openEditSchedule(entry)}
                            className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:border-emerald-500 transition-all shadow-sm"
                          >
                            <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                              {getCourseName(entry)}
                            </div>
                            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 flex items-center justify-between">
                              <span>{entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}</span>
                              <span className="text-slate-400 font-normal">{getRoomName(entry)}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedDay(dayIdx);
                      openAddSchedule();
                    }}
                    className="w-full mt-3 py-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-all flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Qo'shish
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: CLEAN SEARCHABLE LIST */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Barcha Darslar Ro'yxati ({filteredSchedule.length} ta dars)
            </h3>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {filteredSchedule.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">Darslar topilmadi</div>
            ) : (
              filteredSchedule.map(entry => (
                <div key={entry.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 font-bold text-xs">
                      {DAYS[entry.day_of_week].slice(0, 3)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                        <span>{getCourseName(entry)}</span>
                        {hasCollision(entry) && (
                          <span className="text-[10px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Ziddiyat
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          <Clock className="w-3 h-3" /> {entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" /> {getRoomName(entry)}
                        </span>
                        {entry.teacher_name && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400" /> {entry.teacher_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditSchedule(entry)}
                      className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg transition-all"
                    >
                      Tahrirlash
                    </button>
                    <button
                      onClick={() => handleDeleteSchedule(entry.id)}
                      className="px-3 py-1.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-semibold rounded-lg transition-all"
                    >
                      O'chirish
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Room Management Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-500" />
            O'quv Xonalari Ro'yxati ({rooms.length} ta xona)
          </h3>
          <button
            onClick={openAddRoom}
            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
          >
            + Xona Qo'shish
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {rooms.map(room => (
            <div
              key={room.id}
              className="p-3.5 bg-slate-50 dark:bg-slate-700/40 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between group"
            >
              <div>
                <p className="font-bold text-sm text-slate-900 dark:text-white">{room.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{room.capacity} ta o'quvchi sig'imi</p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => openEditRoom(room)}
                  className="p-1 text-slate-400 hover:text-emerald-500 rounded"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteRoom(room.id)}
                  className="p-1 text-slate-400 hover:text-red-500 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {editing ? 'Dars Jadvalini Tahrirlash' : 'Yangi Dars Qo\'shish'}
            </h3>

            <form onSubmit={(e) => { e.preventDefault(); handleSaveSchedule(); }} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kurs</label>
                <select
                  value={form.course_id}
                  onChange={(e) => setForm({ ...form, course_id: e.target.value })}
                  className={selectCls}
                >
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Xona</label>
                <select
                  value={form.room_id}
                  onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                  className={selectCls}
                >
                  {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.capacity} ta o'rin)</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Hafta Kuni</label>
                <select
                  value={form.day_of_week}
                  onChange={(e) => setForm({ ...form, day_of_week: parseInt(e.target.value) })}
                  className={selectCls}
                >
                  {DAYS.map((day, i) => <option key={i} value={i}>{day}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Boshlanish vaqti</label>
                  <input
                    type="time"
                    value={form.start_time}
                    onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tugash vaqti</label>
                  <input
                    type="time"
                    value={form.end_time}
                    onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">O'qituvchi (Ustozlar ro'yxati)</label>
                <select
                  value={form.teacher_name}
                  onChange={(e) => setForm({ ...form, teacher_name: e.target.value })}
                  className={selectCls}
                >
                  <option value="">-- O'qituvchini tanlang --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.full_name}>
                      👨‍🏫 {t.full_name} ({t.subject || 'O\'qituvchi'})
                    </option>
                  ))}
                </select>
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
                  disabled={saving}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <button
              onClick={() => setShowRoomModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {editingRoom ? 'Xonani Tahrirlash' : 'Yangi Xona Qo\'shish'}
            </h3>

            <form onSubmit={(e) => { e.preventDefault(); handleSaveRoom(); }} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Xona nomi</label>
                <input
                  type="text"
                  required
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                  placeholder="Masalan: 1-Xona (Kompyuter zali)"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">O'quvchilar sig'imi</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={roomForm.capacity}
                  onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                  placeholder="20"
                  className={inputCls}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving || !roomForm.name}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Collisions Alert Modal */}
      {showCollisionsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative">
            <button
              onClick={() => setShowCollisionsModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-red-500 mb-2">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Jadvaldagi Vaqt Ziddiyatlari</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Quyidagi darslar bir vaqtda bitta xonaga biriktirilgan. Iltimos vaqtni yoki xonani o'zgartiring:
            </p>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {collisions.map((c, i) => (
                <div key={i} className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl space-y-1">
                  <div className="text-xs font-bold text-red-400 flex items-center justify-between">
                    <span>{c.room?.name} — {DAYS[c.day]}</span>
                  </div>
                  <div className="text-xs text-slate-300">
                    • {getCourseName(c.entry1)} ({c.entry1.start_time.slice(0, 5)}-{c.entry1.end_time.slice(0, 5)})
                  </div>
                  <div className="text-xs text-slate-300">
                    • {getCourseName(c.entry2)} ({c.entry2.start_time.slice(0, 5)}-{c.entry2.end_time.slice(0, 5)})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
