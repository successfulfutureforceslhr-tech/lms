"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Anchor,
  Award,
  BookOpen,
  ChevronDown,
  Clock,
  CreditCard,
  FileText,
  MessageCircle,
  Medal,
  MousePointerClick,
  Plane,
  Play,
  ScanLine,
  Shield,
  ShieldCheck,
  Trophy,
  Unlock
} from 'lucide-react';
import Hero from '@/components/Hero';
import CourseCard from '@/components/CourseCard';
import VideoPlayerWithWatermark from '@/components/VideoPlayerWithWatermark';
import { SAMPLE_LESSONS } from '@/lib/courses-data';
import { usePublishedCourses } from '@/lib/admin-store';
import { PAYMENT_ACCOUNTS } from '@/lib/constants';
import { useBrand } from '@/lib/site-settings';

const TABS = [
  { id: 'all', label: 'Featured' },
  { id: 'issb', label: 'ISSB' },
  { id: 'initial_prep', label: 'Initial Tests' },
  { id: 'army', label: 'Army' },
  { id: 'navy', label: 'Navy' },
  { id: 'paf', label: 'PAF' },
  { id: 'cadet_college', label: 'Cadet Colleges' },
  { id: 'entry_test', label: 'Entry Tests' },
  { id: 'academics', label: 'School & College' }
];

const FEATURED_SLUGS = [
  'issb-complete-prep', 'initial-intelligence-mastery', 'initial-academic-mastery', 'pma-long-course',
  'pn-cadet', 'paf-gdp', 'army-soldier', 'mdcat-prep'
];

const FAQ = [
  ['Can I try a course before paying?', 'Yes. Lecture 1 of every course is free for everyone. Watch it, check the teaching style, then decide.'],
  ['How do I enrol?', 'Pick your course, pay by JazzCash, EasyPaisa or bank transfer, and send the receipt on WhatsApp. Your access and batch group are activated after verification.'],
  ['Are the mock tests like the real initial test?', 'They use a computer-test layout with a countdown timer, question palette, flagging and a detailed review with explanations after submission.'],
  ['Can I watch lectures on my phone?', 'Yes. The whole platform is mobile-friendly. Videos carry a moving watermark with your name and number to discourage sharing.'],
  ['Do you offer ISSB preparation?', 'Yes. The ISSB Master course covers screening, the 10-second WAT, picture stories, SRT, GTO tasks and interview practice.']
];

export default function HomePage() {
  const brand = useBrand();
  const courses = usePublishedCourses();
  const [tab, setTab] = useState<string>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const counts = useMemo(() => {
    const by = (c: string) => courses.filter((x) => x.category === c).length;
    return { army: by('army'), navy: by('navy'), paf: by('paf'), issb: by('issb') + by('initial_prep') };
  }, [courses]);

  const shown = useMemo(() => {
    if (tab === 'all') {
      return FEATURED_SLUGS.map((s) => courses.find((c) => c.slug === s)).filter(Boolean) as typeof courses;
    }
    return courses.filter((c) => c.category === tab).slice(0, 8);
  }, [tab, courses]);

  const demoCourse = courses[0];
  const demoLesson = SAMPLE_LESSONS[1][0];

  const wings = [
    { title: 'Pakistan Army', cat: 'army', n: counts.army, icon: Shield, tone: 'from-blue-600 to-brand-dark', text: 'PMA, TCC, AMC, AFNS, Soldier, Clerk' },
    { title: 'Pakistan Navy', cat: 'navy', n: counts.navy, icon: Anchor, tone: 'from-sky-500 to-slate-900', text: 'PN Cadet, Technical, Marine, Sailor' },
    { title: 'PAF Air Force', cat: 'paf', n: counts.paf, icon: Plane, tone: 'from-cyan-500 to-blue-800', text: 'GDP, CAE, AD, Aerotrade, Admin' },
    { title: 'ISSB & Initial Tests', cat: 'issb', n: counts.issb, icon: Medal, tone: 'from-orange-500 to-rose-700', text: 'Intelligence, Academic & ISSB master' }
  ];

  const steps = [
    { icon: MousePointerClick, title: 'Choose your course', text: 'Browse by Army, Navy, PAF or entry test and check eligibility.' },
    { icon: Play, title: 'Watch Lecture 1 free', text: 'Try the lecture, notes and style with zero payment.' },
    { icon: CreditCard, title: 'Pay & send receipt', text: 'JazzCash, EasyPaisa or bank. Share the slip on WhatsApp.' },
    { icon: Unlock, title: 'Get full access', text: 'All lectures, mock tests and your batch group unlock.' }
  ];

  const tools = [
    { href: '/tests', icon: Clock, title: 'Computerized mock tests', text: 'Timer, palette, flagging and full answer review.', span: 'lg:col-span-2' },
    { href: '/tests/wat', icon: Play, title: '10-second WAT', text: 'One word every 10 seconds, just like ISSB.', span: '' },
    { href: '/portal/leaderboard', icon: Trophy, title: 'Leaderboard', text: 'See how you rank by score and speed.', span: '' },
    { href: '/admission-form', icon: ScanLine, title: 'Admission & roll slip', text: 'Fill biodata once and print your official slip.', span: '' },
    { href: '/tests/non-verbal-pdf', icon: BookOpen, title: 'Solved pattern guides', text: 'Verbal & non-verbal shortcuts with visuals.', span: '' }
  ];

  return (
    <div className="pb-8">
      <Hero courseCount={courses.length} />

      {/* Wings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wings.map((w) => {
            const Icon = w.icon;
            return (
              <Link
                key={w.cat}
                href={`/courses?cat=${w.cat}`}
                className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${w.tone} text-white p-6 min-h-[11rem] flex flex-col justify-between shadow-soft hover:-translate-y-1 transition-transform`}
              >
                <div className="absolute inset-0 bg-dots opacity-60" />
                <Icon className="absolute -right-5 -bottom-6 w-32 h-32 text-white/10" />
                <div className="relative w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="relative">
                  <div className="font-display font-extrabold text-lg">{w.title}</div>
                  <div className="text-xs text-white/80 mt-1">{w.text}</div>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold">
                    {w.n} courses <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="max-w-2xl">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-dark">How it works</span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">From first click to full access in four steps</h2>
        </div>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="relative bg-white rounded-3xl border border-slate-200/80 shadow-card p-6">
                <span className="absolute right-5 top-4 font-display text-5xl font-black text-brand-tint">{i + 1}</span>
                <span className="relative w-12 h-12 rounded-2xl bg-brand text-white flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="relative font-display font-bold text-slate-900 mt-4">{s.title}</h3>
                <p className="relative text-sm text-slate-500 mt-1.5 leading-relaxed">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-dark">Courses</span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">Find your preparation track</h2>
          </div>
          <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-accent-dark">
            View all {courses.length} courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-none pb-2" role="tablist" aria-label="Course categories">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                tab === t.id ? 'bg-brand text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-light hover:text-brand'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {shown.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      {/* Free demo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-[2rem] bg-gradient-to-br from-brand-deep via-brand-dark to-brand text-white p-6 sm:p-10 lg:p-12 grid lg:grid-cols-5 gap-10 items-center overflow-hidden relative">
          <div className="absolute inset-0 bg-dots opacity-60" />
          <div className="relative lg:col-span-2 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-bold bg-accent text-white px-3.5 py-1.5 rounded-full">
              <Play className="w-3 h-3 fill-white" /> Free demo lecture
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">Try before you enrol</h2>
            <p className="text-blue-100/85 leading-relaxed">
              Lecture 1 of every course is open to everyone. No sign-up, no payment — just press play.
            </p>
            <ul className="space-y-3 text-sm">
              {[
                'Moving watermark with learner name & number',
                'Lessons 2 onwards unlock after enrolment',
                'Direct WhatsApp button for doubts'
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative lg:col-span-3">
            <VideoPlayerWithWatermark
              course={demoCourse}
              lesson={demoLesson}
              isEnrolled={false}
              studentName="Guest Candidate"
              studentPhone={brand.phone}
            />
          </div>
        </div>
      </section>

      {/* Tools bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="max-w-2xl">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-dark">Student toolkit</span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">Practice the way the real test feels</h2>
        </div>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {tools.map((t, i) => {
            const Icon = t.icon;
            const dark = i === 0;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`group rounded-3xl p-6 flex flex-col justify-between min-h-[10rem] transition-all hover:-translate-y-1 ${t.span} ${
                  dark ? 'bg-brand text-white shadow-soft' : 'bg-white border border-slate-200/80 shadow-card'
                }`}
              >
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${dark ? 'bg-white/15' : 'bg-accent-soft text-accent-dark'}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div className="mt-6">
                  <h3 className="font-display font-bold text-lg">{t.title}</h3>
                  <p className={`text-sm mt-1 ${dark ? 'text-blue-100/85' : 'text-slate-500'}`}>{t.text}</p>
                  <span className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold ${dark ? 'text-accent-light' : 'text-brand'}`}>
                    Open <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Payment */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-card p-6 sm:p-10">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-dark">Easy payment</span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-2">JazzCash, EasyPaisa & bank transfer</h2>
            <p className="text-sm text-slate-500 mt-2">Send the fee, share the receipt on WhatsApp and get activated.</p>
          </div>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-red-50 border border-red-100 p-5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-red-600">JazzCash</div>
              <div className="font-display text-xl font-extrabold text-slate-900 mt-2">{PAYMENT_ACCOUNTS.jazzcash.accountNumber}</div>
              <div className="text-xs text-slate-600 mt-1">Title: <strong>{PAYMENT_ACCOUNTS.jazzcash.accountTitle}</strong></div>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">EasyPaisa</div>
              <div className="font-display text-xl font-extrabold text-slate-900 mt-2">{PAYMENT_ACCOUNTS.easypaisa.accountNumber}</div>
              <div className="text-xs text-slate-600 mt-1">Title: <strong>{PAYMENT_ACCOUNTS.easypaisa.accountTitle}</strong></div>
            </div>
            <div className="rounded-2xl bg-brand-tint border border-blue-100 p-5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-brand">{PAYMENT_ACCOUNTS.bank.title}</div>
              <div className="font-display text-xl font-extrabold text-slate-900 mt-2">{PAYMENT_ACCOUNTS.bank.accountNumber}</div>
              <div className="text-xs text-slate-600 mt-1">Title: <strong>{PAYMENT_ACCOUNTS.bank.accountTitle}</strong></div>
              <div className="text-[11px] text-slate-500 mt-1 font-mono break-all">IBAN: {PAYMENT_ACCOUNTS.bank.iban}</div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-brand text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-display font-bold">Paid already? Send your receipt</div>
              <p className="text-xs text-blue-100/80 mt-1">Access and batch group are activated after verification.</p>
            </div>
            <a
              href={`https://wa.me/${brand.phoneRaw}?text=${encodeURIComponent('Assalam-o-Alaikum, I have transferred the course fee. Here is my receipt screenshot.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-dark text-white font-bold text-sm px-6 py-3 rounded-full whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 fill-white" /> Send receipt on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-dark">FAQ</span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">Questions, answered</h2>
        </div>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a], i) => {
            const open = openFaq === i;
            return (
              <div key={q} className="bg-white rounded-2xl border border-slate-200/80 shadow-card">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-4 text-left px-5 py-4"
                >
                  <span className="font-display font-bold text-slate-900 text-[15px]">{q}</span>
                  <ChevronDown className={`w-5 h-5 text-brand shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <p className="px-5 pb-5 text-sm text-slate-600 leading-relaxed">{a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-brand to-brand-light text-white px-6 sm:px-12 py-12 text-center">
          <div className="absolute inset-0 bg-dots opacity-60" />
          <div className="relative max-w-2xl mx-auto space-y-4">
            <Award className="w-10 h-10 text-accent mx-auto" />
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">Start your preparation today</h2>
            <p className="text-blue-100/90">Create a free account, watch Lecture 1 and take your first mock test.</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href="/register" className="inline-flex items-center gap-2 bg-accent hover:bg-accent-light text-white font-bold text-sm px-7 py-3.5 rounded-full">
                Create free account <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/courses" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-sm px-7 py-3.5 rounded-full">
                <FileText className="w-4 h-4" /> Browse courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
