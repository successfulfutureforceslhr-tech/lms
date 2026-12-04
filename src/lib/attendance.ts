"use client";

import { useEffect, useState } from 'react';

/* ------------------------------------------------------------------ */
/* Types & presentation                                                */
/* ------------------------------------------------------------------ */

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

export const ATTENDANCE_STATUSES: AttendanceStatus[] = ['present', 'absent', 'late', 'leave'];

export interface AttendanceRecord {
  courseId: number;
  studentId: string;
  /** Local calendar day, YYYY-MM-DD */
  date: string;
  status: AttendanceStatus;
  note?: string;
  markedAt: string;
}

export interface AttendanceSettings {
  /** Students below this percentage are flagged (admin report + student portal). */
  minPercent: number;
}

export const DEFAULT_ATTENDANCE_SETTINGS: AttendanceSettings = { minPercent: 75 };

/** Full class names are written out so Tailwind keeps them. */
export const STATUS_META: Record<
  AttendanceStatus,
  { label: string; short: string; chip: string; active: string; cell: string; dot: string }
> = {
  present: {
    label: 'Present',
    short: 'P',
    chip: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    active: 'bg-emerald-600 text-white border-emerald-600',
    cell: 'bg-emerald-100 text-emerald-800',
    dot: 'bg-emerald-500'
  },
  absent: {
    label: 'Absent',
    short: 'A',
    chip: 'bg-red-50 text-red-800 border-red-200',
    active: 'bg-red-600 text-white border-red-600',
    cell: 'bg-red-100 text-red-800',
    dot: 'bg-red-500'
  },
  late: {
    label: 'Late',
    short: 'L',
    chip: 'bg-amber-50 text-amber-800 border-amber-200',
    active: 'bg-amber-500 text-white border-amber-500',
    cell: 'bg-amber-100 text-amber-800',
    dot: 'bg-amber-500'
  },
  leave: {
    label: 'Leave',
    short: 'Lv',
    chip: 'bg-sky-50 text-sky-800 border-sky-200',
    active: 'bg-sky-600 text-white border-sky-600',
    cell: 'bg-sky-100 text-sky-800',
    dot: 'bg-sky-500'
  }
};

const RECORDS_KEY = 'sf_attendance';
const SETTINGS_KEY = 'sf_attendance_settings';
export const ATTENDANCE_UPDATED_EVENT = 'sf_attendance_updated';

/* ------------------------------------------------------------------ */
/* Dates (always LOCAL time: a UTC based date is a day behind in the   */
/* early hours of the morning in Pakistan)                             */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function isValidISODate(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function isValidMonth(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function currentMonth(): string {
  return monthOf(todayISO());
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** 0 = Sunday ... 6 = Saturday */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function dateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

function isRecord(x: unknown): x is AttendanceRecord {
  const r = x as AttendanceRecord;
  return (
    !!r &&
    typeof r.courseId === 'number' &&
    typeof r.studentId === 'string' &&
    isValidISODate(r.date) &&
    ATTENDANCE_STATUSES.includes(r.status)
  );
}

export function getAttendanceRecords(): AttendanceRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isRecord) : [];
  } catch {
    return [];
  }
}

function writeRecords(records: AttendanceRecord[]): boolean {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    return false; // storage full / blocked
  }
  window.dispatchEvent(new Event(ATTENDANCE_UPDATED_EVENT));
  return true;
}

const keyOf = (r: Pick<AttendanceRecord, 'courseId' | 'studentId' | 'date'>) =>
  `${r.courseId}|${r.studentId}|${r.date}`;

export interface DayEntry {
  studentId: string;
  /** null removes the mark for that student (back to "not marked") */
  status: AttendanceStatus | null;
  note?: string;
}

/** Upserts (or clears) the marks of one course on one day. Returns false if the browser refused to store them. */
export function saveDayAttendance(courseId: number, date: string, entries: DayEntry[]): boolean {
  if (typeof window === 'undefined' || !isValidISODate(date)) return false;
  const map = new Map<string, AttendanceRecord>();
  getAttendanceRecords().forEach((r) => map.set(keyOf(r), r));
  const now = new Date().toISOString();
  for (const e of entries) {
    const k = keyOf({ courseId, studentId: e.studentId, date });
    if (!e.status) {
      map.delete(k);
      continue;
    }
    const note = e.note?.trim().slice(0, 140);
    map.set(k, { courseId, studentId: e.studentId, date, status: e.status, ...(note ? { note } : {}), markedAt: now });
  }
  return writeRecords(Array.from(map.values()));
}

export function clearAttendance(courseId?: number): boolean {
  if (typeof window === 'undefined') return false;
  const keep = courseId === undefined ? [] : getAttendanceRecords().filter((r) => r.courseId !== courseId);
  return writeRecords(keep);
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export function clampPercent(n: unknown): number {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return DEFAULT_ATTENDANCE_SETTINGS.minPercent;
  return Math.min(100, Math.max(0, v));
}

export function getAttendanceSettings(): AttendanceSettings {
  if (typeof window === 'undefined') return DEFAULT_ATTENDANCE_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_ATTENDANCE_SETTINGS;
    return { minPercent: clampPercent(JSON.parse(raw)?.minPercent) };
  } catch {
    return DEFAULT_ATTENDANCE_SETTINGS;
  }
}

export function saveAttendanceSettings(settings: AttendanceSettings): boolean {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ minPercent: clampPercent(settings.minPercent) }));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(ATTENDANCE_UPDATED_EVENT));
  return true;
}

/** SSR safe: starts with defaults, then loads from the browser and follows later changes. */
export function useAttendance(): { records: AttendanceRecord[]; settings: AttendanceSettings; loaded: boolean } {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [settings, setSettings] = useState<AttendanceSettings>(DEFAULT_ATTENDANCE_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const load = () => {
      setRecords(getAttendanceRecords());
      setSettings(getAttendanceSettings());
      setLoaded(true);
    };
    load();
    window.addEventListener(ATTENDANCE_UPDATED_EVENT, load);
    return () => window.removeEventListener(ATTENDANCE_UPDATED_EVENT, load);
  }, []);
  return { records, settings, loaded };
}

/* ------------------------------------------------------------------ */
/* Summaries                                                           */
/* ------------------------------------------------------------------ */

export interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  leave: number;
  /** days that have any mark */
  marked: number;
  /** present + late */
  attended: number;
  /** present + late + absent. Approved leave is excused, so it is not counted against the student. */
  counted: number;
  /** null while nothing countable is marked */
  percent: number | null;
}

export function summarize(records: AttendanceRecord[]): AttendanceSummary {
  const s = { present: 0, absent: 0, late: 0, leave: 0 };
  records.forEach((r) => {
    s[r.status] += 1;
  });
  const attended = s.present + s.late;
  const counted = attended + s.absent;
  return {
    ...s,
    marked: records.length,
    attended,
    counted,
    percent: counted === 0 ? null : Math.round((attended / counted) * 100)
  };
}

export function isBelowMinimum(percent: number | null, settings: AttendanceSettings): boolean {
  return percent !== null && percent < settings.minPercent;
}

/** Tone for a percentage badge: ok / warn / low / none */
export function percentTone(percent: number | null, settings: AttendanceSettings): 'ok' | 'warn' | 'low' | 'none' {
  if (percent === null) return 'none';
  if (percent < settings.minPercent) return 'low';
  if (percent < Math.min(100, settings.minPercent + 10)) return 'warn';
  return 'ok';
}

export const TONE_CLASS: Record<'ok' | 'warn' | 'low' | 'none', string> = {
  ok: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warn: 'bg-amber-50 text-amber-800 border-amber-200',
  low: 'bg-red-50 text-red-700 border-red-200',
  none: 'bg-gray-50 text-gray-500 border-gray-200'
};

export const TONE_BAR: Record<'ok' | 'warn' | 'low' | 'none', string> = {
  ok: 'bg-emerald-500',
  warn: 'bg-amber-500',
  low: 'bg-red-500',
  none: 'bg-gray-300'
};

export function forStudent(records: AttendanceRecord[], studentId: string, courseId?: number): AttendanceRecord[] {
  return records.filter((r) => r.studentId === studentId && (courseId === undefined || r.courseId === courseId));
}

export function forCourseDay(records: AttendanceRecord[], courseId: number, date: string): Map<string, AttendanceRecord> {
  const m = new Map<string, AttendanceRecord>();
  records.forEach((r) => {
    if (r.courseId === courseId && r.date === date) m.set(r.studentId, r);
  });
  return m;
}

export interface MonthReportRow {
  studentId: string;
  /** day of month -> status */
  days: Record<number, AttendanceStatus | undefined>;
  summary: AttendanceSummary;
}

export function buildMonthReport(
  records: AttendanceRecord[],
  courseId: number,
  studentIds: string[],
  month: string
): MonthReportRow[] {
  const inMonth = records.filter((r) => r.courseId === courseId && monthOf(r.date) === month);
  return studentIds.map((studentId) => {
    const mine = inMonth.filter((r) => r.studentId === studentId);
    const days: MonthReportRow['days'] = {};
    mine.forEach((r) => {
      days[Number(r.date.slice(8, 10))] = r.status;
    });
    return { studentId, days, summary: summarize(mine) };
  });
}

/** Days of the month on which this course has at least one mark (the "class days"). */
export function classDaysOf(records: AttendanceRecord[], courseId: number, month: string): number[] {
  const set = new Set<number>();
  records.forEach((r) => {
    if (r.courseId === courseId && monthOf(r.date) === month) set.add(Number(r.date.slice(8, 10)));
  });
  return Array.from(set).sort((a, b) => a - b);
}

/* ------------------------------------------------------------------ */
/* CSV                                                                 */
/* ------------------------------------------------------------------ */

/** Quotes a cell and neutralises spreadsheet formulas (=, +, -, @) in user-typed text. */
function csvCell(value: string | number): string {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(rows: (string | number)[][]): string {
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function downloadTextFile(filename: string, text: string, mime = 'text/csv;charset=utf-8'): void {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ */
/* Demo data (admin button, only to preview the screens)               */
/* ------------------------------------------------------------------ */

function hash01(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

/**
 * Marks the last ~24 days (Sundays off) for the given students so the screens can be previewed.
 * The 2nd student is absent on every 3rd class day, so one row always shows the "below minimum" state.
 */
export function seedDemoAttendance(courseId: number, studentIds: string[]): boolean {
  const map = new Map<string, AttendanceRecord>();
  getAttendanceRecords().forEach((r) => map.set(keyOf(r), r));
  const now = new Date().toISOString();
  const today = new Date();
  let classDay = 0;
  for (let back = 0; back < 24; back++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
    if (d.getDay() === 0) continue;
    classDay += 1;
    const date = toISODate(d);
    studentIds.forEach((studentId, idx) => {
      const r = hash01(`${courseId}|${studentId}|${date}`);
      let status: AttendanceStatus = 'present';
      if (idx % 3 === 1) {
        status = classDay % 3 === 0 ? 'absent' : r < 0.1 ? 'late' : 'present';
      } else {
        const absentRate = idx % 3 === 0 ? 0.08 : 0.14;
        if (r < absentRate) status = 'absent';
        else if (r < absentRate + 0.08) status = 'late';
        else if (r < absentRate + 0.11) status = 'leave';
      }
      map.set(keyOf({ courseId, studentId, date }), { courseId, studentId, date, status, markedAt: now });
    });
  }
  return writeRecords(Array.from(map.values()));
}
