"use client";

import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Save,
  Printer,
  Download,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  CheckCheck,
  Eraser,
  Trash2,
  Sparkles,
  AlertTriangle,
  Users
} from 'lucide-react';
import type { Course } from '@/types';
import type { CadetSession } from '@/lib/auth';
import { useBrand, normalizeWhatsApp, isValidWhatsApp } from '@/lib/site-settings';
import {
  ATTENDANCE_STATUSES,
  STATUS_META,
  TONE_CLASS,
  buildMonthReport,
  classDaysOf,
  clearAttendance,
  currentMonth,
  dateLabel,
  daysInMonth,
  downloadTextFile,
  forCourseDay,
  isBelowMinimum,
  isValidISODate,
  isValidMonth,
  monthLabel,
  monthOf,
  percentTone,
  saveAttendanceSettings,
  saveDayAttendance,
  seedDemoAttendance,
  shiftMonth,
  summarize,
  toCsv,
  todayISO,
  toISODate,
  useAttendance,
  clampPercent,
  type AttendanceStatus
} from '@/lib/attendance';
import AttendanceMatrix, { AttendanceLegend, type MatrixRow } from '@/components/attendance/AttendanceMatrix';

const inputCls =
  'px-3 py-2 rounded-lg border border-gray-300 text-xs bg-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none';

type View = 'mark' | 'report';
type Draft = Record<string, { status: AttendanceStatus | null; note: string }>;

interface Props {
  courses: Course[];
  cadets: CadetSession[];
  onToast: (message: string) => void;
}

function shiftDate(date: string, delta: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return toISODate(new Date(y, m - 1, d + delta));
}

/** Admin tab: mark daily attendance per course and read the monthly report. */
export default function AttendanceManager({ courses, cadets, onToast }: Props) {
  const brand = useBrand();
  const { records, settings } = useAttendance();

  const [view, setView] = useState<View>('mark');
  const [courseId, setCourseId] = useState<number | null>(null);
  const [date, setDate] = useState<string>(() => todayISO());
  const [month, setMonth] = useState<string>(() => currentMonth());
  const [draft, setDraft] = useState<Draft>({});
  const [dirty, setDirty] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<null | (() => void)>(null);
  const [minInput, setMinInput] = useState<string>('75');
  const [confirmClear, setConfirmClear] = useState(false);

  const studentsOf = (cid: number) =>
    cadets
      .filter((c) => c.role === 'student' && (c.enrolled_courses || []).includes(cid))
      .sort((a, b) => a.roll_number.localeCompare(b.roll_number));

  // Courses that have students come first
  const courseOptions = useMemo(() => {
    const counts = new Map<number, number>();
    cadets.forEach((c) => {
      if (c.role === 'student') (c.enrolled_courses || []).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
    });
    return [...courses]
      .map((c) => ({ course: c, count: counts.get(c.id) || 0 }))
      .sort((a, b) => (b.count > 0 ? 1 : 0) - (a.count > 0 ? 1 : 0) || a.course.id - b.course.id);
  }, [courses, cadets]);

  useEffect(() => {
    if (courseId === null && courseOptions.length > 0) setCourseId(courseOptions[0].course.id);
  }, [courseId, courseOptions]);

  useEffect(() => setMinInput(String(settings.minPercent)), [settings.minPercent]);

  const course = courses.find((c) => c.id === courseId) || null;
  const students = useMemo(() => (courseId === null ? [] : studentsOf(courseId)), [cadets, courseId]); // eslint-disable-line react-hooks/exhaustive-deps
  const saved = useMemo(() => (courseId === null ? new Map() : forCourseDay(records, courseId, date)), [records, courseId, date]);

  // (Re)build the draft from what is stored, unless the admin is in the middle of editing
  useEffect(() => {
    if (dirty) return;
    const next: Draft = {};
    students.forEach((s) => {
      const r = saved.get(s.id);
      next[s.id] = { status: r?.status ?? null, note: r?.note ?? '' };
    });
    setDraft(next);
  }, [students, saved, dirty]);

  const guard = (fn: () => void) => {
    if (dirty) setPendingSwitch(() => fn);
    else fn();
  };
  const discardAndSwitch = () => {
    pendingSwitch?.();
    setPendingSwitch(null);
    setDirty(false);
  };

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setDraft((d) => ({ ...d, [studentId]: { note: d[studentId]?.note ?? '', status: d[studentId]?.status === status ? null : status } }));
    setDirty(true);
  };
  const setNote = (studentId: string, note: string) => {
    setDraft((d) => ({ ...d, [studentId]: { status: d[studentId]?.status ?? null, note } }));
    setDirty(true);
  };
  const markAll = (status: AttendanceStatus | null) => {
    setDraft((d) => {
      const next: Draft = {};
      students.forEach((s) => (next[s.id] = { status, note: d[s.id]?.note ?? '' }));
      return next;
    });
    setDirty(true);
  };

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, leave: 0, unmarked: 0 };
    students.forEach((s) => {
      const st = draft[s.id]?.status;
      if (st) c[st] += 1;
      else c.unmarked += 1;
    });
    return c;
  }, [students, draft]);

  const save = () => {
    if (courseId === null || !isValidISODate(date)) return;
    if (date > todayISO()) {
      onToast('Future dates cannot be marked.');
      return;
    }
    const ok = saveDayAttendance(
      courseId,
      date,
      students.map((s) => ({ studentId: s.id, status: draft[s.id]?.status ?? null, note: draft[s.id]?.note }))
    );
    if (!ok) {
      onToast('Could not save: the browser storage is full or blocked.');
      return;
    }
    setDirty(false);
    onToast(`Attendance saved for ${dateLabel(date)}: ${counts.present} present, ${counts.absent} absent, ${counts.late} late, ${counts.leave} leave.`);
  };

  const changeDate = (next: string) => {
    if (!isValidISODate(next) || next > todayISO()) return;
    guard(() => setDate(next));
  };
  const changeCourse = (id: number) => guard(() => setCourseId(id));

  const whatsappLink = (s: CadetSession) => {
    const raw = normalizeWhatsApp(s.phone_number);
    if (!isValidWhatsApp(s.phone_number)) return null;
    const text = `Assalam-o-Alaikum ${s.full_name}, you were marked absent in "${course?.title ?? 'your course'}" on ${dateLabel(date)}. Please let us know if there is any issue and join the next class. — ${brand.name}`;
    return `https://wa.me/${raw}?text=${encodeURIComponent(text)}`;
  };

  /* ---------------------------- report data ---------------------------- */
  const report = useMemo(() => {
    if (courseId === null) return { rows: [] as MatrixRow[], classDays: [] as number[], total: summarize([]), below: 0, avg: null as number | null };
    const enrolled = studentsOf(courseId);
    const inMonthIds = new Set(records.filter((r) => r.courseId === courseId && monthOf(r.date) === month).map((r) => r.studentId));
    // Keep students who have marks this month even if their course access was removed later
    const extra = cadets.filter((c) => inMonthIds.has(c.id) && !enrolled.some((e) => e.id === c.id));
    const list = [...enrolled, ...extra];
    const raw = buildMonthReport(records, courseId, list.map((s) => s.id), month);
    const rows: MatrixRow[] = list.map((student, i) => ({ student, row: raw[i] }));
    const classDays = classDaysOf(records, courseId, month);
    const total = summarize(records.filter((r) => r.courseId === courseId && monthOf(r.date) === month));
    const below = rows.filter((r) => isBelowMinimum(r.row.summary.percent, settings)).length;
    return { rows, classDays, total, below, avg: total.percent };
  }, [records, cadets, courseId, month, settings]); // eslint-disable-line react-hooks/exhaustive-deps

  const exportCsv = () => {
    if (!course) return;
    const dayCount = daysInMonth(month);
    const header = [
      'Roll No',
      'Student',
      'Phone',
      'Course',
      'Month',
      ...Array.from({ length: dayCount }, (_, i) => String(i + 1)),
      'Present',
      'Absent',
      'Late',
      'Leave',
      'Attendance %',
      `Below ${settings.minPercent}%`
    ];
    const rows = report.rows.map(({ student, row }) => [
      student.roll_number,
      student.full_name,
      normalizeWhatsApp(student.phone_number),
      course.title,
      monthLabel(month),
      ...Array.from({ length: dayCount }, (_, i) => (row.days[i + 1] ? STATUS_META[row.days[i + 1]!].short : '')),
      row.summary.present,
      row.summary.absent,
      row.summary.late,
      row.summary.leave,
      row.summary.percent === null ? '' : `${row.summary.percent}%`,
      isBelowMinimum(row.summary.percent, settings) ? 'Yes' : ''
    ]);
    downloadTextFile(`attendance-${course.slug || course.id}-${month}.csv`, toCsv([header, ...rows]));
    onToast('Attendance CSV downloaded.');
  };

  const saveMin = () => {
    const v = clampPercent(minInput);
    if (!saveAttendanceSettings({ minPercent: v })) {
      onToast('Could not save the setting: browser storage is blocked.');
      return;
    }
    onToast(`Minimum attendance set to ${v}%.`);
  };

  const hasAnyForCourse = courseId !== null && records.some((r) => r.courseId === courseId);

  const doSeed = () => {
    if (courseId === null || students.length === 0) return;
    if (seedDemoAttendance(courseId, students.map((s) => s.id))) {
      setDirty(false);
      onToast('Sample attendance loaded for the last 3 weeks (demo data).');
    } else onToast('Could not save sample data: browser storage is blocked.');
  };
  const doClear = () => {
    if (courseId === null) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearAttendance(courseId);
    setConfirmClear(false);
    setDirty(false);
    onToast('All attendance for this course was deleted.');
  };

  /* ------------------------------- render ------------------------------ */
  const courseSelect = (
    <label className="flex flex-col gap-1 min-w-[240px] flex-1">
      <span className="text-[11px] font-bold text-gray-600">Course</span>
      <select
        id="att-course"
        value={courseId ?? ''}
        onChange={(e) => changeCourse(Number(e.target.value))}
        className={inputCls}
      >
        {courseOptions.map(({ course: c, count }) => (
          <option key={c.id} value={c.id}>
            {c.title} — {count} student{count === 1 ? '' : 's'}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-4" data-testid="attendance-manager">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-accent-dark" /> Student Attendance
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Mark Present / Absent / Late / Leave for each course day. Students see their own attendance in their portal.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 text-xs font-bold self-start">
            {(['mark', 'report'] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                data-testid={`att-view-${v}`}
                onClick={() => guard(() => setView(v))}
                className={`px-4 py-2 rounded-lg transition-colors ${view === v ? 'bg-brand text-white shadow' : 'text-gray-600 hover:text-gray-900'}`}
              >
                {v === 'mark' ? 'Mark Attendance' : 'Monthly Report'}
              </button>
            ))}
          </div>
        </div>

        {pendingSwitch && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900" data-testid="att-discard-banner">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold flex-1">You have unsaved attendance changes. Switch anyway and discard them?</span>
            <button type="button" onClick={discardAndSwitch} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold">
              Discard & switch
            </button>
            <button type="button" onClick={() => setPendingSwitch(null)} className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 font-bold">
              Stay here
            </button>
          </div>
        )}

        {view === 'mark' ? (
          <div className="flex flex-wrap items-end gap-3">
            {courseSelect}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-gray-600">Date</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous day"
                  onClick={() => changeDate(shiftDate(date, -1))}
                  className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <input
                  id="att-date"
                  type="date"
                  value={date}
                  max={todayISO()}
                  onChange={(e) => changeDate(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  aria-label="Next day"
                  disabled={date >= todayISO()}
                  onClick={() => changeDate(shiftDate(date, 1))}
                  className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={date === todayISO()}
                  onClick={() => changeDate(todayISO())}
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-bold disabled:opacity-40"
                >
                  Today
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            {courseSelect}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-gray-600">Month</span>
              <div className="flex items-center gap-1.5">
                <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))} className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <input
                  id="att-month"
                  type="month"
                  value={month}
                  max={currentMonth()}
                  onChange={(e) => isValidMonth(e.target.value) && setMonth(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={month >= currentMonth()}
                  onClick={() => setMonth(shiftMonth(month, 1))}
                  className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-gray-600">Minimum attendance %</span>
              <div className="flex items-center gap-1.5">
                <input
                  id="att-min"
                  type="number"
                  min={0}
                  max={100}
                  value={minInput}
                  onChange={(e) => setMinInput(e.target.value)}
                  className={`${inputCls} w-20`}
                />
                <button type="button" onClick={saveMin} className="px-3 py-2 rounded-lg bg-brand text-white text-xs font-bold hover:bg-brand-light">
                  Set
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {courseOptions.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">No courses yet. Add a course first.</div>
      )}

      {/* ------------------------------ MARK ------------------------------ */}
      {view === 'mark' && course && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-black text-gray-900">{dateLabel(date)}</div>
              <div className="text-[11px] text-gray-500 truncate max-w-[520px]">{course.title}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold" data-testid="att-counts">
              {ATTENDANCE_STATUSES.map((k) => (
                <span key={k} className={`px-2.5 py-1 rounded-full border ${STATUS_META[k].chip}`}>
                  {STATUS_META[k].label}: <span data-testid={`count-${k}`}>{counts[k]}</span>
                </span>
              ))}
              <span className="px-2.5 py-1 rounded-full border bg-gray-50 text-gray-600 border-gray-200">
                Not marked: <span data-testid="count-unmarked">{counts.unmarked}</span>
              </span>
            </div>
          </div>

          {students.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Users className="w-8 h-8 text-gray-300 mx-auto" />
              <p className="text-sm font-bold text-gray-700">No student is enrolled in this course.</p>
              <p className="text-xs text-gray-500">Grant course access from the Students tab, then mark attendance here.</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex flex-wrap items-center gap-2">
                <button type="button" data-testid="att-mark-all" onClick={() => markAll('present')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                  <CheckCheck className="w-4 h-4" /> Mark all present
                </button>
                <button type="button" onClick={() => markAll(null)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 text-xs font-bold text-gray-700">
                  <Eraser className="w-4 h-4" /> Clear all
                </button>
                <div className="flex-1" />
                {dirty && <span className="text-[11px] font-bold text-amber-700">Unsaved changes</span>}
                <button
                  type="button"
                  data-testid="att-save"
                  onClick={save}
                  disabled={!dirty}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand hover:bg-brand-light text-white text-xs font-bold disabled:opacity-50"
                >
                  <Save className="w-4 h-4 text-accent" /> Save Attendance
                </button>
              </div>

              <div className="divide-y divide-gray-100">
                {students.map((s, idx) => {
                  const d = draft[s.id] ?? { status: null, note: '' };
                  const sum = summarize(records.filter((r) => r.studentId === s.id && r.courseId === course.id));
                  const tone = percentTone(sum.percent, settings);
                  const wa = d.status === 'absent' ? whatsappLink(s) : null;
                  return (
                    <div key={s.id} data-testid={`att-row-${s.id}`} className="px-4 py-3 flex flex-col xl:flex-row xl:items-center gap-3">
                      <div className="flex items-center gap-3 xl:w-[300px] flex-shrink-0 min-w-0">
                        <span className="w-6 text-center text-[11px] font-bold text-gray-400">{idx + 1}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-gray-900 truncate">{s.full_name}</div>
                          <div className="text-[11px] text-gray-500">
                            <span className="font-mono text-emerald-700">{s.roll_number}</span> · {s.phone_number}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {ATTENDANCE_STATUSES.map((k) => (
                          <button
                            key={k}
                            type="button"
                            data-testid={`att-${s.id}-${k}`}
                            aria-pressed={d.status === k}
                            onClick={() => setStatus(s.id, k)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${d.status === k ? STATUS_META[k].active : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}
                          >
                            {STATUS_META[k].label}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={d.note}
                        maxLength={140}
                        placeholder="Note (admin only, optional)"
                        aria-label={`Note for ${s.full_name}`}
                        onChange={(e) => setNote(s.id, e.target.value)}
                        className={`${inputCls} flex-1 min-w-[140px]`}
                      />

                      <div className="flex items-center gap-2 xl:w-[120px] justify-end flex-shrink-0">
                        {wa && (
                          <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Message about the absence on WhatsApp"
                            data-testid={`att-wa-${s.id}`}
                            className="p-2 rounded-lg bg-[#25D366] hover:bg-[#20ba5a] text-white"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}
                        <span className={`px-2 py-1 rounded-md border text-[11px] font-black ${TONE_CLASS[tone]}`} title="Overall attendance in this course">
                          {sum.percent === null ? '—' : `${sum.percent}%`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ----------------------------- REPORT ----------------------------- */}
      {view === 'report' && course && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Class days marked', value: report.classDays.length, testid: 'rep-days' },
              { label: 'Students', value: report.rows.length, testid: 'rep-students' },
              { label: 'Average attendance', value: report.avg === null ? '—' : `${report.avg}%`, testid: 'rep-avg' },
              { label: `Below ${settings.minPercent}%`, value: report.below, testid: 'rep-below', warn: report.below > 0 }
            ].map((c) => (
              <div key={c.label} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
                <div className="text-[11px] font-bold uppercase text-gray-500">{c.label}</div>
                <div className={`text-2xl font-black ${c.warn ? 'text-red-600' : 'text-brand'}`} data-testid={c.testid}>
                  {c.value}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-black text-gray-900">{monthLabel(month)}</div>
                <div className="text-[11px] text-gray-500 truncate max-w-[520px]">{course.title}</div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" data-testid="att-export" onClick={exportCsv} disabled={report.rows.length === 0} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-xs font-bold text-gray-700 disabled:opacity-50">
                  <Download className="w-4 h-4" /> Export CSV
                </button>
                <a
                  href={`/admin/attendance-report?course=${course.id}&month=${month}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="att-print"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand hover:bg-brand-light text-white text-xs font-bold"
                >
                  <Printer className="w-4 h-4 text-accent" /> Print / PDF report
                </a>
              </div>
            </div>
            <div className="overflow-x-auto">
              <AttendanceMatrix month={month} rows={report.rows} settings={settings} classDays={report.classDays} />
            </div>
            <div className="p-4 border-t border-gray-100">
              <AttendanceLegend minPercent={settings.minPercent} />
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------- tools ----------------------------- */}
      {course && (
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
          {!hasAnyForCourse && students.length > 0 && (
            <button type="button" data-testid="att-seed" onClick={doSeed} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-gray-300 bg-white hover:bg-gray-50 font-bold text-gray-700">
              <Sparkles className="w-4 h-4 text-accent-dark" /> Load sample attendance (demo)
            </button>
          )}
          {hasAnyForCourse && (
            <button type="button" data-testid="att-clear" onClick={doClear} onBlur={() => setConfirmClear(false)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border font-bold ${confirmClear ? 'bg-red-600 text-white border-red-600' : 'bg-white text-red-600 border-red-200 hover:bg-red-50'}`}>
              <Trash2 className="w-4 h-4" /> {confirmClear ? 'Click again to delete ALL attendance of this course' : 'Delete all attendance of this course'}
            </button>
          )}
          <span>Stored in this browser only (demo). A real deployment saves it in the database.</span>
        </div>
      )}
    </div>
  );
}
