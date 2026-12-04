"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import type { Course } from '@/types';
import {
  STATUS_META,
  TONE_BAR,
  TONE_CLASS,
  ATTENDANCE_STATUSES,
  currentMonth,
  daysInMonth,
  forStudent,
  isBelowMinimum,
  monthLabel,
  monthOf,
  percentTone,
  shiftMonth,
  summarize,
  todayISO,
  useAttendance,
  weekdayOf,
  type AttendanceRecord
} from '@/lib/attendance';

interface Props {
  studentId: string | null;
  /** all courses; the panel lists the ones that have marks for this student */
  courses: Course[];
}

const WEEK_HEAD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Student portal card: overall %, per-course %, and a month calendar with the daily marks. */
export default function StudentAttendancePanel({ studentId, courses }: Props) {
  const { records, settings, loaded } = useAttendance();
  const mine = useMemo(() => (studentId ? forStudent(records, studentId) : []), [records, studentId]);

  // Courses that have at least one mark for this student (history stays visible if access is removed later)
  const list = useMemo(() => {
    const ids = new Set(mine.map((r) => r.courseId));
    return courses.filter((c) => ids.has(c.id));
  }, [courses, mine]);

  const [selected, setSelected] = useState<number | null>(null);
  const [month, setMonth] = useState<string>('');
  useEffect(() => setMonth(currentMonth()), []);
  useEffect(() => {
    if (list.length === 0) return setSelected(null);
    if (selected === null || !list.some((c) => c.id === selected)) setSelected(list[0].id);
  }, [list, selected]);

  const overall = summarize(mine);
  const lowCourses = list.filter((c) => isBelowMinimum(summarize(mine.filter((r) => r.courseId === c.id)).percent, settings));
  const course = list.find((c) => c.id === selected) || null;

  const monthRecords = useMemo(() => {
    const m = new Map<number, AttendanceRecord>();
    if (!month) return m;
    mine
      .filter((r) => r.courseId === selected && monthOf(r.date) === month)
      .forEach((r) => m.set(Number(r.date.slice(8, 10)), r));
    return m;
  }, [mine, selected, month]);

  const total = month ? daysInMonth(month) : 0;
  const lead = month ? (weekdayOf(`${month}-01`) + 6) % 7 : 0; // Monday first
  const today = todayISO();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const overallTone = percentTone(overall.percent, settings);

  return (
    <section className="space-y-4" data-testid="student-attendance">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-accent-dark" /> My Attendance
          </h2>
          <p className="text-xs text-slate-500">Your daily class attendance. Minimum required: {settings.minPercent}%.</p>
        </div>
      </div>

      {!loaded ? null : mine.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500" data-testid="student-att-empty">
          No attendance has been marked for you yet. It appears here after your first class.
        </div>
      ) : (
        <>
          {(isBelowMinimum(overall.percent, settings) || lowCourses.length > 0) && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800" data-testid="student-att-warning">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-black text-sm">Your attendance is below {settings.minPercent}%</p>
                <p>
                  {lowCourses.length > 0
                    ? `Please attend regularly in: ${lowCourses.map((c) => c.title).join(', ')}.`
                    : 'Please attend regularly to stay on track.'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Overall + per course */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="text-[11px] font-bold uppercase text-slate-500">Overall attendance</div>
                <div className="flex items-end gap-3">
                  <div className="text-4xl font-black text-brand" data-testid="student-att-overall">
                    {overall.percent === null ? '—' : `${overall.percent}%`}
                  </div>
                  <span className={`mb-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${TONE_CLASS[overallTone]}`}>
                    {overallTone === 'low' ? 'Below minimum' : overallTone === 'none' ? 'No data' : 'On track'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full ${TONE_BAR[overallTone]}`} style={{ width: `${overall.percent ?? 0}%` }} />
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {ATTENDANCE_STATUSES.map((k) => (
                    <div key={k} className={`rounded-lg border py-1.5 ${STATUS_META[k].chip}`}>
                      <div className="text-base font-black">{overall[k]}</div>
                      <div className="text-[9px] font-bold uppercase">{STATUS_META[k].label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {list.map((c) => {
                  const s = summarize(mine.filter((r) => r.courseId === c.id));
                  const tone = percentTone(s.percent, settings);
                  const active = c.id === selected;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      data-testid={`student-att-course-${c.id}`}
                      onClick={() => setSelected(c.id)}
                      className={`w-full text-left rounded-xl border p-3 space-y-2 transition-colors ${active ? 'border-brand bg-brand-tint/40 shadow-sm' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 line-clamp-2">{c.title}</span>
                        <span className={`px-2 py-0.5 rounded-md border text-[11px] font-black flex-shrink-0 ${TONE_CLASS[tone]}`}>
                          {s.percent === null ? '—' : `${s.percent}%`}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full ${TONE_BAR[tone]}`} style={{ width: `${s.percent ?? 0}%` }} />
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {s.present} present · {s.absent} absent · {s.late} late · {s.leave} leave
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calendar */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-slate-900" data-testid="student-att-month">{month ? monthLabel(month) : ''}</div>
                  <div className="text-[11px] text-slate-500 truncate max-w-[420px]">{course?.title}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" aria-label="Previous month" onClick={() => month && setMonth(shiftMonth(month, -1))} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    disabled={!month || month >= currentMonth()}
                    onClick={() => month && setMonth(shiftMonth(month, 1))}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center">
                {WEEK_HEAD.map((w) => (
                  <div key={w} className="text-[10px] font-bold uppercase text-slate-400 pb-1">
                    {w}
                  </div>
                ))}
                {cells.map((d, i) => {
                  if (d === null) return <div key={`e${i}`} />;
                  const rec = monthRecords.get(d);
                  const iso = `${month}-${String(d).padStart(2, '0')}`;
                  const isToday = iso === today;
                  return (
                    <div
                      key={d}
                      data-testid={`student-att-day-${d}`}
                      data-status={rec?.status ?? ''}
                      title={rec ? STATUS_META[rec.status].label : undefined}
                      className={`h-12 sm:h-14 rounded-lg flex flex-col items-center justify-center text-xs font-bold ${rec ? STATUS_META[rec.status].cell : 'bg-slate-50 text-slate-400'} ${isToday ? 'ring-2 ring-brand' : ''}`}
                    >
                      <span>{d}</span>
                      {rec && <span className="text-[9px] font-black leading-none mt-0.5">{STATUS_META[rec.status].short}</span>}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                {ATTENDANCE_STATUSES.map((k) => (
                  <span key={k} className="inline-flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${STATUS_META[k].dot}`} /> {STATUS_META[k].label}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200" /> No class / not marked
                </span>
              </div>

            </div>
          </div>
        </>
      )}
    </section>
  );
}
