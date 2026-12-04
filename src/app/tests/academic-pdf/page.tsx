"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Play, GraduationCap } from 'lucide-react';
import { MATRIC_ACADEMIC_QUESTIONS, INTER_ACADEMIC_QUESTIONS } from '@/lib/academic-questions-data';
import { MODULE_CATEGORIES, academicCategoryKeyFromLabel } from '@/lib/test-modules';
import { useBrand } from '@/lib/site-settings';
import { PdfBrandHeader, PdfBrandFooter, PdfWatermark } from '@/components/pdf/PdfBrand';

const ALL_QUESTIONS = [...MATRIC_ACADEMIC_QUESTIONS, ...INTER_ACADEMIC_QUESTIONS];

export default function AcademicPdfGuidePage() {
  const brand = useBrand();
  const [selected, setSelected] = useState<string>('all');

  // Course lectures link here with ?cat=<category key>
  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get('cat');
    if (cat && MODULE_CATEGORIES.academic.some((c) => c.key === cat)) setSelected(cat);
  }, []);

  const categories = MODULE_CATEGORIES.academic;
  const selectedDef = categories.find((c) => c.key === selected);
  const shown = ALL_QUESTIONS.filter(
    (q) => selected === 'all' || academicCategoryKeyFromLabel(q.category || '') === selected
  );

  return (
    <div className="min-h-screen bg-slate-100 py-6 text-slate-900 print:bg-white print:py-0 print:text-black">
      <PdfWatermark />

      {/* Controls (hidden when printing) */}
      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 space-y-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/tests"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-brand bg-slate-50 px-3 py-2 rounded-xl border border-gray-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Tests Hub</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => window.print()}
              className="bg-brand hover:bg-brand-light text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-md"
            >
              <Printer className="w-4 h-4 text-accent" />
              <span>Print / Save as PDF ({shown.length} Qs)</span>
            </button>
            {selectedDef && (
              <Link
                href={`/tests/quiz/${selectedDef.quizId}?cat=${selectedDef.key}`}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-md"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start this category QuizBank</span>
              </Link>
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-wrap gap-2">
          <button
            onClick={() => setSelected('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${selected === 'all' ? 'bg-brand text-white border-brand' : 'bg-white text-gray-700 border-gray-200'}`}
          >
            All Academic Questions ({ALL_QUESTIONS.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setSelected(c.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${selected === c.key ? 'bg-brand text-white border-brand' : 'bg-white text-gray-700 border-gray-200'}`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      {/* Printable document */}
      <div className="max-w-5xl mx-auto bg-white border border-gray-300 shadow-xl print:shadow-none print:border-none rounded-3xl print:rounded-none overflow-hidden p-8 sm:p-12 print:p-0">
        <div className="border-b-2 border-brand pb-6 mb-8 text-center space-y-2">
          <PdfBrandHeader kicker="Academic Test Preparation" />
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-2">
            <GraduationCap className="w-7 h-7 text-accent" />
            ACADEMIC TEST SOLVED QUESTION BANK
          </h1>
          <p className="text-xs text-gray-600 font-medium">
            {selectedDef ? selectedDef.title : 'Matric & Intermediate Level'} • {shown.length} Questions with Answer Keys & Explanations
          </p>
          <span className="inline-block bg-amber-100 text-amber-900 px-3 py-0.5 rounded-full border border-amber-300 text-xs font-bold">
            Prepared by: {brand.leadInstructor} (Lead Instructor)
          </span>
        </div>

        <div className="space-y-6">
          {shown.map((q, idx) => (
            <div key={q.id} className="p-5 rounded-2xl border border-gray-200 bg-white space-y-3 break-inside-avoid">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-brand bg-brand-tint px-2 py-0.5 rounded">{q.category}</span>
                <span className="text-[11px] font-bold text-gray-400">Q{idx + 1}</span>
              </div>
              <p className="text-sm font-bold text-gray-900 leading-snug">{q.question_text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                  const text = q[`option_${opt.toLowerCase()}` as 'option_a'];
                  const isCorrect = q.correct_option === opt;
                  return (
                    <div
                      key={opt}
                      className={`px-3 py-2 rounded-lg border ${isCorrect ? 'bg-emerald-50 border-emerald-300 font-bold text-emerald-900' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
                    >
                      <strong>{opt}.</strong> {text}
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                <strong className="text-emerald-700">Answer {q.correct_option}:</strong> {q.explanation}
              </p>
            </div>
          ))}
        </div>

        <PdfBrandFooter subtitle="Academic Preparation Hub" />
      </div>
    </div>
  );
}
