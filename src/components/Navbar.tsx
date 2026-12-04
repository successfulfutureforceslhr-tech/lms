"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Shield,
  Menu,
  X,
  ChevronDown,
  MessageCircle,
  LogOut,
  LayoutDashboard,
  UserPlus,
  LogIn,
  FileText,
  Clock,
  BookOpen,
  Play,
  Award,
  Trophy,
  Sparkles
} from 'lucide-react';
import { useBrand } from '@/lib/site-settings';
import { getCurrentUser, logoutUser, CadetSession } from '@/lib/auth';

type MenuId = 'courses' | 'tests' | 'account' | null;

const COURSE_COLUMNS = [
  {
    title: 'Pakistan Army',
    cat: 'army',
    links: [
      ['PMA Long Course', 'pma-long-course'],
      ['TCC Technical Cadet', 'tcc-technical-cadet'],
      ['AMC Medical Cadet', 'amc-medical-cadet'],
      ['LCC Lady Cadet', 'army-lcc'],
      ['Soldier', 'army-soldier']
    ]
  },
  {
    title: 'Pakistan Navy',
    cat: 'navy',
    links: [
      ['PN Cadet Commission', 'pn-cadet'],
      ['Technical Branch', 'navy-technical'],
      ['Marine', 'navy-marine'],
      ['Sailor', 'navy-sailor'],
      ['SSC', 'navy-ssc']
    ]
  },
  {
    title: 'PAF Air Force',
    cat: 'paf',
    links: [
      ['GDP Pilot', 'paf-gdp'],
      ['CAE Engineering', 'paf-cae'],
      ['AD Air Defence', 'paf-ad'],
      ['Aerotrade', 'paf-aerotrade'],
      ['A & SD Admin', 'paf-asd']
    ]
  },
  {
    title: 'Masters & Colleges',
    cat: 'issb',
    links: [
      ['ISSB Complete Master', 'issb-complete-prep'],
      ['Initial Intelligence', 'initial-intelligence-mastery'],
      ['Initial Academic', 'initial-academic-mastery'],
      ['Cadet College Prep', 'cadet-college-prep'],
      ['MDCAT / ECAT', 'mdcat-prep']
    ]
  }
] as const;

const TEST_LINKS = [
  { href: '/tests', label: 'Computerized Mock Tests', hint: 'Verbal, Non-Verbal, Academic', icon: Clock },
  { href: '/tests/wat', label: '10-Second WAT', hint: 'ISSB word association', icon: Play },
  { href: '/tests/non-verbal-pdf', label: 'Non-Verbal Solved Guide', hint: 'Step-by-step patterns', icon: BookOpen },
  { href: '/tests/verbal-pdf', label: 'Verbal Solved Guide', hint: 'Shortcuts & formulas', icon: FileText },
  { href: '/portal/leaderboard', label: 'National Leaderboard', hint: 'Top scorers', icon: Trophy }
];

export default function Navbar() {
  const brand = useBrand();
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'courses' | 'tests' | null>(null);
  const [currentUser, setCurrentUser] = useState<CadetSession | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
    const sync = () => setCurrentUser(getCurrentUser());
    window.addEventListener('sf_auth_changed', sync);
    return () => window.removeEventListener('sf_auth_changed', sync);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSignOut = () => {
    logoutUser();
    setCurrentUser(null);
    setOpenMenu(null);
    router.push('/login');
  };

  const toggle = (id: Exclude<MenuId, null>) => setOpenMenu(openMenu === id ? null : id);
  const dashHref = currentUser?.role === 'admin' ? '/admin' : '/portal/dashboard';
  const firstName = currentUser?.role === 'admin' ? 'Admin' : currentUser?.full_name?.split(' ')[0] || 'Account';
  const waHref = `https://wa.me/${brand.phoneRaw}?text=${encodeURIComponent(`Assalam-o-Alaikum, I want admission guidance for ${brand.shortName}.`)}`;

  const linkCls = (href: string) =>
    `px-3.5 py-2 rounded-full text-[13px] font-semibold transition-colors ${
      pathname === href ? 'bg-brand text-white' : 'text-slate-700 hover:bg-brand-tint hover:text-brand'
    }`;

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-5 pt-3 no-print">
      <div ref={wrapRef} className="relative max-w-7xl mx-auto">
        <nav className="flex items-center justify-between gap-3 h-16 pl-4 pr-3 bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-soft">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label={`${brand.shortName} home`}>
            {brand.logoImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logoImage} alt={brand.name} className="h-10 w-auto max-w-[56px] object-contain" />
            ) : (
              <span className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center shadow-md">
                <Shield className="w-5 h-5 text-white" />
                <span className="absolute -right-0.5 -top-0.5 w-3 h-3 rounded-full bg-accent border-2 border-white" />
              </span>
            )}
            <span className="leading-tight">
              <span className="block font-display font-extrabold text-[15px] text-slate-900 tracking-tight">
                {brand.logo.primary} <span className="text-accent">{brand.logo.accent}</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">{brand.logo.tagline}</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden xl:flex items-center gap-1">
            <Link href="/" className={linkCls('/')}>Home</Link>

            <button
              type="button"
              onClick={() => toggle('courses')}
              aria-expanded={openMenu === 'courses'}
              className={`px-3.5 py-2 rounded-full text-[13px] font-semibold inline-flex items-center gap-1 transition-colors ${
                openMenu === 'courses' || pathname.startsWith('/courses') ? 'bg-brand text-white' : 'text-slate-700 hover:bg-brand-tint hover:text-brand'
              }`}
            >
              Courses <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'courses' ? 'rotate-180' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => toggle('tests')}
              aria-expanded={openMenu === 'tests'}
              className={`px-3.5 py-2 rounded-full text-[13px] font-semibold inline-flex items-center gap-1 transition-colors ${
                openMenu === 'tests' || pathname.startsWith('/tests') ? 'bg-brand text-white' : 'text-slate-700 hover:bg-brand-tint hover:text-brand'
              }`}
            >
              Mock Tests <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'tests' ? 'rotate-180' : ''}`} />
            </button>

            <Link href="/admission-form" className={linkCls('/admission-form')}>Admission</Link>
            <Link href="/success-stories" className={linkCls('/success-stories')}>Results</Link>
          </div>

          {/* Right actions */}
          <div className="hidden xl:flex items-center gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="w-10 h-10 rounded-full bg-whatsapp hover:bg-whatsapp-dark text-white flex items-center justify-center transition-transform hover:scale-105"
            >
              <MessageCircle className="w-[18px] h-[18px] fill-white" />
            </a>

            {!currentUser ? (
              <>
                <Link href="/login" className="px-4 py-2.5 rounded-full text-[13px] font-bold text-brand hover:bg-brand-tint transition-colors inline-flex items-center gap-1.5">
                  <LogIn className="w-4 h-4" /> Sign in
                </Link>
                <Link href="/register" className="px-5 py-2.5 rounded-full text-[13px] font-bold bg-accent hover:bg-accent-dark text-white shadow-md transition-colors inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Register
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggle('account')}
                  aria-expanded={openMenu === 'account'}
                  className="pl-1.5 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-brand-light bg-white inline-flex items-center gap-2 transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-[13px] font-bold text-slate-800">{firstName}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${openMenu === 'account' ? 'rotate-180' : ''}`} />
                </button>
                {openMenu === 'account' && (
                  <div className="absolute right-0 top-full mt-3 w-64 bg-white border border-slate-200 rounded-2xl shadow-soft p-2">
                    <div className="px-3 py-2 mb-1 border-b border-slate-100">
                      <div className="text-sm font-bold text-slate-900 truncate">{currentUser.full_name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{currentUser.role === 'admin' ? 'Administrator' : `Roll: ${currentUser.roll_number}`}</div>
                    </div>
                    <Link href={dashHref} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-brand-tint hover:text-brand">
                      <LayoutDashboard className="w-4 h-4" /> {currentUser.role === 'admin' ? 'Admin panel' : 'My dashboard'}
                    </Link>
                    <button type="button" onClick={handleSignOut} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50">
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="xl:hidden w-11 h-11 rounded-xl bg-brand-tint text-brand flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Courses mega menu */}
        {openMenu === 'courses' && (
          <div className="hidden xl:block absolute left-0 right-0 top-full mt-3 bg-white border border-slate-200 rounded-3xl shadow-soft p-6">
            <div className="grid grid-cols-4 gap-6">
              {COURSE_COLUMNS.map((col) => (
                <div key={col.title}>
                  <div className="text-[11px] font-extrabold uppercase tracking-widest text-accent-dark mb-3">{col.title}</div>
                  <ul className="space-y-1">
                    {col.links.map(([label, slug]) => (
                      <li key={slug}>
                        <Link href={`/courses/${slug}`} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-tint hover:text-brand transition-colors">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/courses?cat=${col.cat}`} className="inline-block mt-2 px-3 text-xs font-bold text-brand hover:underline">
                    View all →
                  </Link>
                </div>
              ))}
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">Every course includes a free Lecture 1 and mock tests.</span>
              <Link href="/courses" className="px-4 py-2 rounded-full bg-brand text-white text-xs font-bold hover:bg-brand-light">Browse all courses</Link>
            </div>
          </div>
        )}

        {/* Tests menu */}
        {openMenu === 'tests' && (
          <div className="hidden xl:block absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[34rem] bg-white border border-slate-200 rounded-3xl shadow-soft p-3">
            <div className="grid grid-cols-2 gap-1">
              {TEST_LINKS.map((t) => {
                const Icon = t.icon;
                return (
                  <Link key={t.href} href={t.href} className="flex items-start gap-3 p-3 rounded-2xl hover:bg-brand-tint transition-colors">
                    <span className="w-9 h-9 shrink-0 rounded-xl bg-accent-soft text-accent-dark flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-slate-900">{t.label}</span>
                      <span className="block text-[11px] text-slate-500">{t.hint}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile sheet */}
        {mobileOpen && (
          <div className="xl:hidden mt-3 bg-white border border-slate-200 rounded-3xl shadow-soft p-4 max-h-[78vh] overflow-y-auto space-y-2">
            {currentUser ? (
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-brand-tint">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{currentUser.full_name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{currentUser.role === 'admin' ? 'Administrator' : `Roll: ${currentUser.roll_number}`}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={dashHref} className="px-3 py-2 rounded-full bg-brand text-white text-xs font-bold">Dashboard</Link>
                  <button type="button" onClick={handleSignOut} aria-label="Sign out" className="p-2 rounded-full text-red-600 hover:bg-red-50"><LogOut className="w-4 h-4" /></button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="py-3 text-center rounded-2xl border border-brand/20 text-brand text-sm font-bold">Sign in</Link>
                <Link href="/register" className="py-3 text-center rounded-2xl bg-accent text-white text-sm font-bold inline-flex items-center justify-center gap-1.5"><UserPlus className="w-4 h-4" />Register</Link>
              </div>
            )}

            <Link href="/" className="block px-4 py-3 rounded-2xl text-sm font-bold text-slate-800 hover:bg-brand-tint">Home</Link>

            <div className="rounded-2xl border border-slate-100">
              <button type="button" onClick={() => setMobileSection(mobileSection === 'courses' ? null : 'courses')} className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-slate-800">
                Courses <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'courses' ? 'rotate-180' : ''}`} />
              </button>
              {mobileSection === 'courses' && (
                <div className="px-4 pb-4 space-y-4">
                  {COURSE_COLUMNS.map((col) => (
                    <div key={col.title}>
                      <div className="text-[11px] font-extrabold uppercase tracking-widest text-accent-dark mb-1.5">{col.title}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {col.links.map(([label, slug]) => (
                          <Link key={slug} href={`/courses/${slug}`} className="px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{label}</Link>
                        ))}
                        <Link href={`/courses?cat=${col.cat}`} className="px-3 py-1.5 rounded-full bg-brand text-white text-xs font-bold">All →</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100">
              <button type="button" onClick={() => setMobileSection(mobileSection === 'tests' ? null : 'tests')} className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-slate-800">
                Mock Tests <ChevronDown className={`w-4 h-4 transition-transform ${mobileSection === 'tests' ? 'rotate-180' : ''}`} />
              </button>
              {mobileSection === 'tests' && (
                <div className="px-2 pb-2">
                  {TEST_LINKS.map((t) => (
                    <Link key={t.href} href={t.href} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-brand-tint">{t.label}</Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/admission-form" className="block px-4 py-3 rounded-2xl text-sm font-bold text-slate-800 hover:bg-brand-tint">Online Admission & Roll Slip</Link>
            <Link href="/success-stories" className="block px-4 py-3 rounded-2xl text-sm font-bold text-slate-800 hover:bg-brand-tint">Results & Success Stories</Link>

            <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-whatsapp text-white text-sm font-bold">
              <MessageCircle className="w-4 h-4 fill-white" /> Chat on WhatsApp
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
