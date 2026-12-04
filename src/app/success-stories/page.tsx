"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, ArrowRight, GraduationCap, Shield, Trophy, X, ZoomIn } from 'lucide-react';
import { useBrand } from '@/lib/site-settings';
import { SUCCESS_STORIES, StoryItem } from '@/lib/success-stories-data';

export default function SuccessStoriesPage() {
  const brand = useBrand();
  const [filter, setFilter] = useState<'all' | 'defense' | 'academic'>('all');
  const [lightbox, setLightbox] = useState<StoryItem | null>(null);

  const visible = SUCCESS_STORIES.filter((s) => filter === 'all' || s.category === filter);
  const tabs: { id: 'all' | 'defense' | 'academic'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'all', label: `All results (${SUCCESS_STORIES.length})`, icon: Trophy },
    { id: 'defense', label: 'Armed Forces', icon: Shield },
    { id: 'academic', label: 'Academic', icon: GraduationCap }
  ];

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-deep via-brand-dark to-brand text-white p-8 sm:p-12 shadow-soft">
          <div className="absolute inset-0 bg-dots opacity-60" />
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-accent/25 blur-3xl" />
          <div className="relative max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold bg-white/10 border border-white/20 rounded-full px-3.5 py-1.5">
              <Award className="w-3.5 h-3.5 text-accent" /> Results & success stories
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Our candidates&apos; achievements</h1>
            <p className="text-blue-100/90 text-sm sm:text-base">
              Verified selections and results of students prepared at {brand.shortName}.
            </p>
          </div>
        </div>

        {SUCCESS_STORIES.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setFilter(t.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                    filter === t.id ? 'bg-brand text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-light'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              );
            })}
          </div>
        )}

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setLightbox(s)}
                className="group text-left bg-white rounded-3xl border border-slate-200/80 shadow-card overflow-hidden hover:-translate-y-1 hover:shadow-soft transition-all"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt={s.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute left-3 top-3 bg-accent text-white text-[11px] font-bold px-3 py-1 rounded-full">{s.badge}</span>
                  <span className="absolute right-3 top-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display font-bold text-slate-900 leading-snug">{s.title}</h3>
                  <p className="text-xs text-slate-500 mt-1.5">{s.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] border border-dashed border-slate-300 p-10 sm:p-16 text-center">
            <span className="mx-auto w-16 h-16 rounded-3xl bg-accent-soft text-accent-dark flex items-center justify-center">
              <Trophy className="w-8 h-8" />
            </span>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 mt-5">Results will appear here</h2>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              Our first batches are in progress. Join a course today and your success could be the next story we feature.
            </p>
            <Link href="/courses" className="mt-6 inline-flex items-center gap-2 bg-brand hover:bg-brand-light text-white font-bold text-sm px-7 py-3.5 rounded-full">
              Browse courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 flex items-center justify-center p-4" onClick={() => setLightbox(null)} role="dialog" aria-modal="true">
          <button type="button" aria-label="Close" className="absolute right-5 top-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center" onClick={() => setLightbox(null)}>
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightbox.image} alt={lightbox.title} className="w-full max-h-[78vh] object-contain rounded-2xl bg-white" />
            <div className="text-center text-white mt-4">
              <div className="font-display font-bold">{lightbox.title}</div>
              <div className="text-sm text-white/70">{lightbox.subtitle}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
