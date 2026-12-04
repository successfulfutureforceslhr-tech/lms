"use client";

import React from 'react';
import type { CadetSession } from '@/lib/auth';
import {
  STATUS_META,
  TONE_CLASS,
  daysInMonth,
  isBelowMinimum,
  percentTone,
  weekdayOf,
  type AttendanceSettings,
  type MonthReportRow
} from '@/lib/attendance';

export interface MatrixRow {
  student: CadetSession;
  row: MonthReportRow;
}

const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface Props {
  month: string;
  rows: MatrixRow[];
  settings: AttendanceSettings;
  /** days of the month on which the course held class (any mark) */
  classDays: number[];
  /** smaller type for the printed page */
  compact?: boolean;
}

/** Student x day grid with the monthly totals. Used by the admin report and the printable report. */
export default function AttendanceMatrix({ month, rows, settings, classDays, compact = false }: Props) {
  const total = daysInMonth(month);
  const days = Array.from({ length: total }, (_, i) => i + 1);
  const isSunday = (d: number) => weekdayOf(`${month}-${String(d).padStart(2, '0')}`) === 0;
  const text = compact ? 'text-[9px]' : 'text-[11px]';
  const cell = compact ? 'w-[18px] h-[18px] text-[8px]' : 'w-6 h-6 text-[10px]';

  return (
    <table
      className={`w-full table-fixed border-collapse ${compact ? '' : 'min-w-[1150px]'} ${text} [print-color-adjust:exact] [-webkit-print-color-adjust:exact]`}
      data-testid="attendance-matrix"
    >
      <colgroup>
        <col style={{ width: compact ? 150 : 190 }} />
        {days.map((d) => (
          <col key={d} />
        ))}
        {[30, 30, 30, 30].map((w, i) => (
          <col key={i} style={{ width: compact ? 24 : w }} />
        ))}
        <col style={{ width: compact ? 44 : 58 }} />
      </colgroup>
      <thead>
        <tr className="bg-gray-100 text-gray-700 uppercase">
          <th className="sticky left-0 z-10 bg-gray-100 text-left p-2 border-b border-gray-300">Student</th>
          {days.map((d) => (
            <th
              key={d}
              className={`text-center px-0 py-1 border-b border-gray-300 font-bold ${isSunday(d) ? 'bg-gray-200 text-gray-400' : classDays.includes(d) ? 'text-brand' : 'text-gray-400'}`}
            >
              <div>{d}</div>
              <div className="text-[7px] font-medium">{WEEKDAY_LETTER[weekdayOf(`${month}-${String(d).padStart(2, '0')}`)]}</div>
            </th>
          ))}
          <th className="border-b border-gray-300 text-emerald-700" title="Present">P</th>
          <th className="border-b border-gray-300 text-red-700" title="Absent">A</th>
          <th className="border-b border-gray-300 text-amber-700" title="Late">L</th>
          <th className="border-b border-gray-300 text-sky-700" title="Approved leave">Lv</th>
          <th className="border-b border-gray-300">%</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td colSpan={total + 6} className="p-6 text-center text-gray-400">
              No students to show.
            </td>
          </tr>
        )}
        {rows.map(({ student, row }) => {
          const s = row.summary;
          const tone = percentTone(s.percent, settings);
          const low = isBelowMinimum(s.percent, settings);
          return (
            <tr key={student.id} data-testid={`matrix-row-${student.id}`} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="sticky left-0 z-10 bg-white p-2">
                <div className="font-bold text-gray-900 truncate">{student.full_name}</div>
                <div className="font-mono text-emerald-700 text-[10px]">{student.roll_number}</div>
              </td>
              {days.map((d) => {
                const st = row.days[d];
                return (
                  <td key={d} className={`text-center p-px ${isSunday(d) ? 'bg-gray-100' : ''}`}>
                    {st && (
                      <span
                        data-testid={`cell-${student.id}-${d}`}
                        title={STATUS_META[st].label}
                        className={`inline-flex items-center justify-center rounded font-bold ${cell} ${STATUS_META[st].cell}`}
                      >
                        {STATUS_META[st].short}
                      </span>
                    )}
                  </td>
                );
              })}
              <td className="text-center font-bold text-emerald-700">{s.present}</td>
              <td className="text-center font-bold text-red-700">{s.absent}</td>
              <td className="text-center font-bold text-amber-700">{s.late}</td>
              <td className="text-center font-bold text-sky-700">{s.leave}</td>
              <td className="text-center px-0.5">
                <span
                  data-testid={`pct-${student.id}`}
                  className={`inline-block min-w-[38px] px-1 py-0.5 rounded-md border font-black ${TONE_CLASS[tone]}`}
                  title={low ? `Below the ${settings.minPercent}% minimum` : undefined}
                >
                  {s.percent === null ? '—' : `${s.percent}%`}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function AttendanceLegend({ minPercent }: { minPercent: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-600">
      {(['present', 'absent', 'late', 'leave'] as const).map((k) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <span className={`inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-bold ${STATUS_META[k].cell}`}>
            {STATUS_META[k].short}
          </span>
          {STATUS_META[k].label}
        </span>
      ))}
      <span className="text-gray-500">
        % = (Present + Late) ÷ (Present + Late + Absent). Approved leave is excused. Minimum required: {minPercent}%.
      </span>
    </div>
  );
}
