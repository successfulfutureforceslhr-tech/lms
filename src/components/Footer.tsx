"use client";

import React from 'react';
import Link from 'next/link';
import { Shield, PhoneCall, Mail, MessageCircle, ArrowUpRight } from 'lucide-react';
import { useBrand } from '@/lib/site-settings';

const COLUMNS = [
  {
    title: 'Preparation',
    links: [
      ['ISSB Complete Master', '/courses/issb-complete-prep'],
      ['Pakistan Army', '/courses?cat=army'],
      ['Pakistan Navy', '/courses?cat=navy'],
      ['PAF Air Force', '/courses?cat=paf'],
      ['Cadet Colleges', '/courses?cat=cadet_college'],
      ['Entry Tests', '/courses?cat=entry_test']
    ]
  },
  {
    title: 'Student Tools',
    links: [
      ['Computerized Mock Tests', '/tests'],
      ['10-Second WAT', '/tests/wat'],
      ['Leaderboard', '/portal/leaderboard'],
      ['Online Admission', '/admission-form'],
      ['Results & Stories', '/success-stories'],
      ['Student Login', '/login']
    ]
  }
];

export default function Footer() {
  const brand = useBrand();
  const waHref = `https://wa.me/${brand.phoneRaw}`;
  return (
    <footer className="mt-20 bg-brand-deep text-blue-100/80 no-print">
      {/* CTA strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="-translate-y-1/2 rounded-3xl bg-gradient-to-r from-accent to-accent-light text-white px-6 sm:px-10 py-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xl">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold">Not sure which course fits you?</h3>
            <p className="text-sm text-white/90 mt-1">Message us on WhatsApp and we will guide you to the right batch.</p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-white text-accent-dark font-bold text-sm px-6 py-3.5 rounded-full shadow hover:bg-brand-tint transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp us <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            {brand.logoImage ? (
              <span className="h-11 w-11 rounded-xl bg-white p-1 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.logoImage} alt={brand.name} className="max-h-full max-w-full object-contain" />
              </span>
            ) : (
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-light to-brand flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </span>
            )}
            <div className="leading-tight">
              <div className="font-display font-extrabold text-white text-base">
                {brand.logo.primary} <span className="text-accent">{brand.logo.accent}</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-blue-200/70">{brand.logo.tagline}</div>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-blue-100/70 max-w-sm">
            Online preparation for Pakistan Army, Navy and PAF initial tests, academics and ISSB — with video
            lectures, mock tests and personal guidance.
          </p>
          <p className="text-xs text-blue-200/60">{brand.motto}</p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title} className="lg:col-span-2">
            <h4 className="text-white font-bold text-sm mb-4">{col.title}</h4>
            <ul className="space-y-2.5 text-sm">
              {col.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-accent transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="lg:col-span-4">
          <h4 className="text-white font-bold text-sm mb-4">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><PhoneCall className="w-4 h-4 text-accent-dark" /></span>
              <a href={`tel:${brand.phoneRaw}`} className="hover:text-white">{brand.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><MessageCircle className="w-4 h-4 text-whatsapp" /></span>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp chat</a>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><Mail className="w-4 h-4 text-accent-dark" /></span>
              <a href={`mailto:${brand.supportEmail}`} className="hover:text-white break-all">{brand.supportEmail}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-200/60">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <span>{brand.domain} · Prices in {brand.currency}</span>
        </div>
      </div>
    </footer>
  );
}
