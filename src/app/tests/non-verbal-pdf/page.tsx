"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { NON_VERBAL_500_BANK, BankQuestion } from '@/lib/non-verbal-questions-bank';
import { NON_VERBAL_REASONING_TYPES } from '@/lib/quizzes-data';
import { 
  Printer, 
  ArrowLeft, 
  Play, 
  CheckCircle, 
  Shield, 
  BookOpen, 
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  FileText
} from 'lucide-react';
import { useBrand } from '@/lib/site-settings';
import { getExamTotal } from '@/lib/test-modules';
import { PdfBrandHeader, PdfBrandFooter, PdfWatermark } from '@/components/pdf/PdfBrand';

const QUESTIONS_PER_PAGE = 20;

function NonVerbalPdfGuideContent() {
  const brand = useBrand();
  const searchParams = useSearchParams();
  const catParam = searchParams.get('cat');
  const initialCat = catParam && !isNaN(Number(catParam)) ? Number(catParam) : 'all';

  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>(initialCat);
  const [examTotal, setExamTotal] = useState(52);
  useEffect(() => {
    setExamTotal(getExamTotal('non_verbal'));
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewAllMode, setViewAllMode] = useState(false);

  useEffect(() => {
    const c = searchParams.get('cat');
    if (c && !isNaN(Number(c))) {
      setSelectedCategory(Number(c));
      setCurrentPage(1);
    }
  }, [searchParams]);

  const filteredQuestions = NON_VERBAL_500_BANK.filter((q) => {
    const matchesCat = selectedCategory === 'all' || q.category_id === selectedCategory;
    const matchesQuery = searchQuery === '' || 
      q.question_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / QUESTIONS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const displayedQuestions = viewAllMode
    ? filteredQuestions
    : filteredQuestions.slice(
        (safeCurrentPage - 1) * QUESTIONS_PER_PAGE,
        safeCurrentPage * QUESTIONS_PER_PAGE
      );

  const handleCategorySelect = (catId: number | 'all') => {
    setSelectedCategory(catId);
    setCurrentPage(1);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    setCurrentPage(1);
  };

  const handlePrint = (all: boolean = false) => {
    if (all) {
      setViewAllMode(true);
      setTimeout(() => {
        window.print();
      }, 150);
    } else {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-6 text-slate-900 print:bg-white print:py-0 print:text-black">
      <PdfWatermark />
      
      {/* 1. Interactive Control Header (Hidden when printing) */}
      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 space-y-4">
        
        {/* Top Breadcrumb & Action Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/tests"
              className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-brand bg-slate-50 px-3 py-2 rounded-xl border border-gray-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Tests Hub</span>
            </Link>

            <span className="text-xs font-bold text-gray-500 hidden md:inline">
              Step 2 Preparation Material • {NON_VERBAL_500_BANK.length} Questions Authentic Non-Verbal Bank
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
            <button
              onClick={() => handlePrint(false)}
              className="bg-brand hover:bg-brand-light text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              title="Print current 20 questions"
            >
              <Printer className="w-4 h-4 text-accent" />
              <span>Print Page ({displayedQuestions.length} Qs)</span>
            </button>

            <button
              onClick={() => handlePrint(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              title={`Print all ${NON_VERBAL_500_BANK.length} questions as complete document`}
            >
              <FileText className="w-4 h-4 text-accent" />
              <span>Print All ({NON_VERBAL_500_BANK.length} Qs PDF)</span>
            </button>

            <Link
              href="/tests/quiz/2"
              className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all hover:scale-105"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Exam ({examTotal} Qs)</span>
            </Link>
          </div>
        </div>

        {/* Category Filter & Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search non-verbal questions or patterns..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>

            {/* Questions Counter & Pagination Mode Toggle */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                {viewAllMode 
                  ? `Showing All ${filteredQuestions.length} Questions` 
                  : `Showing ${displayedQuestions.length} of ${filteredQuestions.length} Questions (20 Per Page)`}
              </span>

              <button
                onClick={() => setViewAllMode(!viewAllMode)}
                className="text-xs font-bold px-3 py-1 rounded-lg border border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-700 transition-colors"
              >
                {viewAllMode ? 'Switch to 20 / Page' : 'Show All Questions'}
              </button>
            </div>
          </div>

          {/* Category Filter Badges */}
          <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
            <button
              onClick={() => handleCategorySelect('all')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-brand text-white shadow-sm'
                  : 'bg-slate-50 text-gray-700 hover:bg-slate-100 border border-gray-200'
              }`}
            >
              All Categories (52 Qs)
            </button>

            {NON_VERBAL_REASONING_TYPES.map((catName, idx) => {
              const catId = idx + 1;
              const isSelected = selectedCategory === catId;
              const catCount = NON_VERBAL_500_BANK.filter(q => q.category_id === catId).length;
              if (catCount === 0) return null;
              return (
                <button
                  key={catId}
                  onClick={() => handleCategorySelect(catId)}
                  className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'bg-slate-50 text-gray-700 hover:bg-slate-100 border border-gray-200'
                  }`}
                >
                  {catId}. {catName} ({catCount})
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Pagination Bar (20 per page) */}
        {!viewAllMode && totalPages > 1 && (
          <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs font-bold text-gray-600">
              Page <strong className="text-gray-900">{safeCurrentPage}</strong> of <strong>{totalPages}</strong>
              <span className="text-gray-400 ml-2">
                (Questions {(safeCurrentPage - 1) * QUESTIONS_PER_PAGE + 1} - {Math.min(safeCurrentPage * QUESTIONS_PER_PAGE, filteredQuestions.length)})
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev 20</span>
              </button>

              {/* Page Number Chips */}
              <div className="flex items-center gap-1 overflow-x-auto max-w-xs sm:max-w-md no-scrollbar">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pNum = i + 1;
                  if (
                    pNum === 1 || 
                    pNum === totalPages || 
                    (pNum >= safeCurrentPage - 2 && pNum <= safeCurrentPage + 2)
                  ) {
                    return (
                      <button
                        key={pNum}
                        onClick={() => setCurrentPage(pNum)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center transition-all ${
                          safeCurrentPage === pNum
                            ? 'bg-brand text-white shadow-sm'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  }
                  if (pNum === safeCurrentPage - 3 || pNum === safeCurrentPage + 3) {
                    return <span key={pNum} className="text-gray-400 text-xs px-1">...</span>;
                  }
                  return null;
                })}
              </div>

              <button
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <span>Next 20</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* 2. Official Printable Document Paper (A4 Standard Format) */}
      <div className="max-w-5xl mx-auto bg-white border border-gray-300 shadow-xl print:shadow-none print:border-none rounded-3xl print:rounded-none overflow-hidden p-8 sm:p-12 print:p-0">
        
        {/* Document Official Header Banner */}
        <div className="border-b-2 border-brand pb-6 mb-8 text-center space-y-2">
          <PdfBrandHeader kicker="Armed Forces Selection Simulation" />

          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            GHQ / NHQ / AIR HQ NON-VERBAL INTELLIGENCE MASTER QUESTION BANK
          </h1>

          <p className="text-xs text-gray-600 font-medium">
            Authentic Forces Visual Diagrams • Total {NON_VERBAL_500_BANK.length} Questions with Diagrams, Keys & Spatial Logic
          </p>

          <div className="pt-2 flex items-center justify-center gap-4 text-xs font-bold text-gray-700">
            <span className="bg-amber-100 text-amber-900 px-3 py-0.5 rounded-full border border-amber-300">
              Prepared by: {brand.leadInstructor} (Lead Instructor)
            </span>
            <span className="text-gray-400">•</span>
            <span>20 Questions Per Page Standard ({Math.ceil(NON_VERBAL_500_BANK.length / QUESTIONS_PER_PAGE)} Pages)</span>
          </div>
        </div>

        {/* Categories Guide Index */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 mb-8 print:border print:border-gray-300">
          <h2 className="text-xs font-extrabold text-brand uppercase tracking-wider mb-3">
            Non-Verbal Visual Categories & Question Breakdown:
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-800">
            {NON_VERBAL_REASONING_TYPES.map((type, idx) => {
              const count = NON_VERBAL_500_BANK.filter(q => q.category_id === idx + 1).length;
              if (count === 0) return null;
              return (
                <div key={type} className="flex items-center justify-between p-2 rounded-lg bg-white border border-gray-100">
                  <span className="font-semibold">
                    <strong className="text-emerald-700">{idx + 1}.</strong> {type}
                  </span>
                  <span className="text-[11px] font-bold text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                    {count} Qs
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mirror Reflection Reference Charts (Visible in All / Category 6) */}
        {(selectedCategory === 'all' || selectedCategory === 6) && (safeCurrentPage === 1 || viewAllMode) && (
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 sm:p-6 mb-8 print:border print:border-gray-300">
            <h2 className="text-xs font-extrabold text-brand uppercase tracking-wider mb-3">
              Mirror Images Reference Guide (Words, Numbers, Capital & Small Letters):
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="bg-white p-2 rounded-xl border border-emerald-100 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/non-verbal/mirror-words-ref.webp" alt="Mirror Images of Certain Words and Numbers" className="max-h-72 w-auto object-contain rounded" />
              </div>
              <div className="bg-white p-2 rounded-xl border border-emerald-100 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/non-verbal/mirror-letters-ref.webp" alt="Mirror Images of Capital, Small Letters and Numbers" className="max-h-72 w-auto object-contain rounded" />
              </div>
            </div>
          </div>
        )}

        {/* Questions Render List */}
        <div className="space-y-6">
          {displayedQuestions.map((q, idx) => {
            const displayIndex = viewAllMode 
              ? idx + 1 
              : (safeCurrentPage - 1) * QUESTIONS_PER_PAGE + idx + 1;

            return (
              <div 
                key={q.id}
                className="p-5 rounded-2xl border border-gray-200 hover:border-emerald-300 bg-white transition-all space-y-3 break-inside-avoid print:border-gray-300 print:mb-4 print:p-4"
              >
                {/* Question Header & Badge */}
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-brand text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {displayIndex}
                    </span>
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                      {q.category}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-400 font-semibold">
                    Bank Q#{q.id}
                  </span>
                </div>

                {/* Question Statement */}
                <p className="text-sm sm:text-base font-bold text-gray-900 leading-relaxed">
                  {q.question_text}
                </p>

                {/* Question Diagram / Image */}
                {q.question_image_url && (
                  <div className="py-2 flex justify-center bg-gray-50 rounded-xl border border-gray-100 p-2 print:border-gray-300 print:bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={q.question_image_url}
                      alt={`Question Diagram #${q.id}`}
                      className="max-h-60 sm:max-h-64 object-contain rounded-lg shadow-sm print:max-h-48"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Options Grid (with Option Images) */}
                <div className={`gap-2 text-xs ${q.option_a_image_url ? 'grid grid-cols-2 sm:grid-cols-4' : 'grid grid-cols-1 sm:grid-cols-2'}`}>
                  {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                    const optVal = q[`option_${optKey.toLowerCase()}` as keyof BankQuestion] as string;
                    const optImg = (q as any)[`option_${optKey.toLowerCase()}_image_url`];
                    const isCorrect = q.correct_option === optKey;

                    return (
                      <div
                        key={optKey}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-between text-center gap-2 ${
                          isCorrect
                            ? 'bg-emerald-50/80 border-emerald-400 text-emerald-950 font-bold'
                            : 'bg-slate-50/50 border-gray-200 text-gray-700'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`w-5 h-5 rounded flex items-center justify-center text-[11px] font-black shrink-0 ${
                            isCorrect ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-700'
                          }`}>
                            {optKey}
                          </span>
                          {isCorrect && (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 ml-auto shrink-0" />
                          )}
                        </div>

                        {optImg && (
                          <div className="w-full h-20 flex items-center justify-center p-1 bg-white rounded-lg border border-gray-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={optImg}
                              alt={`Option ${optKey}`}
                              className="max-h-full max-w-full object-contain rounded"
                              loading="lazy"
                            />
                          </div>
                        )}

                        <span className="leading-snug break-words text-[11px]">{optVal}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Solution / Spatial Logic Explanation */}
                <div className="bg-amber-50/60 border border-amber-200/80 p-3 rounded-xl text-xs space-y-1">
                  <span className="font-extrabold text-amber-900 uppercase text-[10px] tracking-wide block">
                    Correct Answer: [{q.correct_option}] • Visual Logic & Solution:
                  </span>
                  <p className="text-gray-800 leading-relaxed font-medium">
                    {q.explanation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Pagination Bar */}
        {!viewAllMode && totalPages > 1 && (
          <div className="no-print mt-8 pt-6 border-t border-gray-200 flex items-center justify-between gap-4 flex-wrap">
            <span className="text-xs text-gray-500 font-semibold">
              Showing Page {safeCurrentPage} of {totalPages} (20 Questions per page)
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={safeCurrentPage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous 20</span>
              </button>

              <button
                disabled={safeCurrentPage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-light text-white text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 shadow"
              >
                <span>Next 20</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Document Footer (Printable & Screen) */}
        <PdfBrandFooter subtitle="Computerized Non-Verbal Intelligence Testing Terminal" />

      </div>

      {/* Floating Action Button (Only on screen) */}
      <div className="no-print fixed bottom-6 right-6 z-40 flex flex-col gap-2">
        <button
          onClick={() => handlePrint(false)}
          className="bg-brand hover:bg-brand-light text-white p-3.5 rounded-full shadow-2xl transition-all hover:scale-110 flex items-center justify-center"
          title="Print Current 20 Questions"
        >
          <Printer className="w-5 h-5 text-accent" />
        </button>
      </div>

    </div>
  );
}

export default function NonVerbalPdfGuidePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-gray-500 font-bold">Loading Solved PDF Guide...</div>}>
      <NonVerbalPdfGuideContent />
    </Suspense>
  );
}
