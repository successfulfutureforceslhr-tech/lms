"use client";

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  MessageCircle,
  Play,
  Shield,
  Plane,
  Anchor,
  Medal
} from 'lucide-react';
import { useBrand } from '@/lib/site-settings';

const WINGS = [
  { label: 'Army', cat: 'army', icon: Shield },
  { label: 'Navy', cat: 'navy', icon: Anchor },
  { label: 'PAF', cat: 'paf', icon: Plane },
  { label: 'ISSB', cat: 'issb', icon: Medal }
];

export default function Hero({ courseCount }: { courseCount: number }) {
  const brand = useBrand();
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-deep via-brand-dark to-brand text-white">
      <div className="absolute inset-0 bg-dots" />
      <div className="absolute -top-32 -right-24 w-[34rem] h-[34rem] rounded-full bg-accent/25 blur-3xl" />
      <div className="absolute -bottom-40 -left-24 w-[30rem] h-[30rem] rounded-full bg-brand-hover/30 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
        {/* Copy */}
        <div className="lg:col-span-7 space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs font-semibold backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
            </span>
            Admissions open · New batches starting
          </span>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold leading-[1.08] tracking-tight">
            Your path to the <span className="text-accent">Armed Forces</span> starts with the right preparation.
          </h1>

          <p className="text-base sm:text-lg text-blue-100/90 max-w-2xl leading-relaxed">
            Video lectures, computerized mock tests, ISSB word-association practice and expert guidance for
            Pakistan Army, Navy and PAF selection — all in one place at {brand.shortName}.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-light text-white font-bold text-sm px-7 py-4 rounded-full shadow-lg shadow-accent/30 transition-all hover:-translate-y-0.5"
            >
              Explore {courseCount} courses <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/tests"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm px-6 py-4 rounded-full backdrop-blur transition-colors"
            >
              <Play className="w-4 h-4 fill-white" /> Try a free mock test
            </Link>
            <a
              href={`https://wa.me/${brand.phoneRaw}?text=${encodeURIComponent('Assalam-o-Alaikum, I need admission guidance.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white/90 hover:text-white font-semibold text-sm px-3 py-4"
            >
              <MessageCircle className="w-4 h-4" /> Talk to us
            </a>
          </div>

          {/* Wing quick-picker */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-200/80 mb-3">Choose your wing</div>
            <div className="flex flex-wrap gap-2.5">
              {WINGS.map((w) => {
                const Icon = w.icon;
                return (
                  <Link
                    key={w.cat}
                    href={`/courses?cat=${w.cat}`}
                    className="group inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white border border-white/20 hover:border-white px-4 py-2.5 text-sm font-bold text-white hover:text-brand transition-all"
                  >
                    <Icon className="w-4 h-4 text-accent" /> {w.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100/90">
            {['Lecture 1 of every course is free', 'Real exam-style timer & palette', 'JazzCash · EasyPaisa · Bank'].map((t) => (
              <li key={t} className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent" /> {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual: stylised exam window */}
        <div className="lg:col-span-5 relative">
          <div className="relative mx-auto max-w-md animate-floaty">
            <div className="rounded-3xl bg-white text-slate-900 shadow-2xl shadow-black/30 overflow-hidden border border-white/40">
              <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Verbal Intelligence · Q 14/50</div>
                <div className="inline-flex items-center gap-1 text-xs font-extrabold text-accent-dark bg-accent-soft px-2.5 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" /> 24:18
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <div className="h-3 rounded-full bg-slate-200 w-11/12" />
                  <div className="h-3 rounded-full bg-slate-200 w-8/12" />
                </div>
                <div className="grid gap-2.5">
                  {['A', 'B', 'C', 'D'].map((o, i) => (
                    <div
                      key={o}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                        i === 1 ? 'border-brand bg-brand-tint text-brand' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${i === 1 ? 'bg-brand text-white' : 'bg-slate-100 text-slate-500'}`}>{o}</span>
                      <span className="h-2.5 rounded-full bg-current opacity-20 flex-1 max-w-[9rem]" />
                    </div>
                  ))}
                </div>
                <div className="pt-1">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Question palette</div>
                  <div className="grid grid-cols-10 gap-1.5">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-5 rounded-md ${i < 13 ? 'bg-emerald-400' : i === 13 ? 'bg-brand' : i % 7 === 0 ? 'bg-accent' : 'bg-slate-200'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-4 sm:-left-10 top-24 bg-white text-slate-900 rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 border border-slate-100">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center"><Play className="w-5 h-5 fill-emerald-600" /></span>
              <div>
                <div className="text-xs font-bold">Lecture 1</div>
                <div className="text-[11px] text-slate-500">Free in every course</div>
              </div>
            </div>
            <div className="absolute -right-3 sm:-right-8 -bottom-6 bg-accent text-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center"><Flag className="w-5 h-5" /></span>
              <div>
                <div className="text-xs font-extrabold">10-second WAT</div>
                <div className="text-[11px] text-white/85">ISSB simulator</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curved bottom edge */}
      <svg className="relative block w-full h-10 sm:h-14 text-[#F5F7FF]" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0,32 C240,64 480,0 720,16 C960,32 1200,64 1440,24 L1440,56 L0,56 Z" />
      </svg>
    </section>
  );
}
