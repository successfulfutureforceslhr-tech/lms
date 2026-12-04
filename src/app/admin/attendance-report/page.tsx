"use client";

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Printer, Lock } from 'lucide-react';
import { getAllRegisteredCadets, getCurrentUser, type CadetSession } from '@/lib/auth';
import { useManagedCourses } from '@/lib/admin-store';
import {
  buildMonthReport,
  classDaysOf,
  currentMonth,
  isBelowMinimum,
  isValidMonth,
  monthLabel,
  monthOf,
  summarize,
  useAttendance
} from '@/lib/attendance';
import AttendanceMatrix, { AttendanceLegend, type MatrixRow } from '@/components/attendance/AttendanceMatrix';
import { PdfBrandHeader, PdfBrandFooter, PdfWatermark } from '@/components/pdf/PdfBrand';

export const runtime = 'edge';

function ReportContent() {
  const params = useSearchParams();
  const courses = useManagedCourses();
  const { records, settings, loaded } = useAttendance();
  const [cadets, setCadets] = useState<CadetSession[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [generatedOn, setGeneratedOn] = useState('');

  useEffect(() => {
    const user = getCurrentUser();
    setIsAdmin(!!user && user.role === 'admin');
    setCadets(getAllRegisteredCadets());
    setGeneratedOn(new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }));
  }, []);

  const courseId = Number(params.get('course'));
  const monthParam = params.get('month');
  const month = isValidMonth(monthParam) ? monthParam : currentMonth();
  const course = courses.find((c) => c.id === courseId) || null;

  const data = useMemo(() => {
    if (!course) return null;
    const enrolled = cadets
      .filter((c) => c.role === 'student' && (c.enrolled_courses || []).includes(course.id))
      .sort((a, b) => a.roll_number.localeCompare(b.roll_number));
    const withMarks = new Set(records.filter((r) => r.courseId === course.id && monthOf(r.date) === month).map((r) => r.studentId));
    const list = [...enrolled, ...cadets.filter((c) => withMarks.has(c.id) && !enrolled.some((e) => e.id === c.id))];
    const raw = buildMonthReport(records, course.id, list.map((s) => s.id), month);
    const rows: MatrixRow[] = list.map((student, i) => ({ student, row: raw[i] }));
    const total = summarize(records.filter((r) => r.courseId === course.id && monthOf(r.date) === month));
    return {
      rows,
      classDays: classDaysOf(records, course.id, month),
      total,
      below: rows.filter((r) => isBelowMinimum(r.row.summary.percent, settings)).length
    };
  }, [course, cadets, records, month, settings]);

  if (isAdmin === false) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-4">
          <Lock className="w-10 h-10 text-accent mx-auto" />
          <h1 className="text-xl font-black text-gray-900">Admin login required</h1>
          <p className="text-sm text-gray-600">The attendance report is only available to the academy admin.</p>
          <Link href="/admin/login" className="inline-block bg-brand text-white font-bold text-sm px-5 py-2.5 rounded-xl">
            Go to admin login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen print:min-h-0">
      <style>{`@media print { @page { size: A4 landscape; margin: 8mm; } html, body, main { background: #fff !important; } tr { break-inside: avoid; } }`}</style>
      <PdfWatermark />

      <div className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link href="/admin" className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 bg-slate-50 px-3 py-2 rounded-xl border border-gray-200">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Panel
          </Link>
          <button
            type="button"
            data-testid="report-print"
            onClick={() => window.print()}
            className="bg-brand hover:bg-brand-light text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-md"
          >
            <Printer className="w-4 h-4 text-accent" /> Print / Save as PDF
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-8 space-y-6 relative z-10 print:py-0 print:space-y-3">
        <PdfBrandHeader kicker="Attendance Report" />

        {!course || !data ? (
          <p className="text-center text-sm text-gray-500 py-16">{loaded && courses.length > 0 ? 'This course was not found.' : 'Loading…'}</p>
        ) : (
          <>
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-black text-gray-900">Monthly Attendance Report</h1>
              <p className="text-sm font-bold text-brand" data-testid="report-course">{course.title}</p>
              <p className="text-xs text-gray-600">
                <span data-testid="report-month">{monthLabel(month)}</span>
                {generatedOn && <> · Generated {generatedOn}</>}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                ['Class days marked', data.classDays.length],
                ['Students', data.rows.length],
                ['Average attendance', data.total.percent === null ? '—' : `${data.total.percent}%`],
                [`Below ${settings.minPercent}%`, data.below]
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl border border-gray-200 px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-gray-500">{label}</div>
                  <div className="text-xl font-black text-brand">{value}</div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto print:overflow-visible">
              <AttendanceMatrix month={month} rows={data.rows} settings={settings} classDays={data.classDays} compact />
            </div>

            <AttendanceLegend minPercent={settings.minPercent} />

            <div className="grid grid-cols-2 gap-16 pt-10 print:pt-4 text-center text-[11px] text-gray-600">
              <div className="border-t border-gray-400 pt-1.5">Class Instructor</div>
              <div className="border-t border-gray-400 pt-1.5">Academy Head</div>
            </div>
          </>
        )}

        <div className="print:[&>div]:mt-2 print:[&>div]:pt-3">
          <PdfBrandFooter subtitle="Attendance Report" />
        </div>
      </div>
    </div>
  );
}

export default function AttendanceReportPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-gray-500">Loading report…</div>}>
      <ReportContent />
    </Suspense>
  );
}
