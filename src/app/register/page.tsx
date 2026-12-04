"use client";

import React, { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Shield, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  GraduationCap, 
  Compass,
  FileText,
  Sparkles,
  ChevronDown,
  Check
} from 'lucide-react';
import { registerCadet } from '@/lib/auth';
import { usePublishedCourses } from '@/lib/admin-store';

export const runtime = 'edge';

function RegisterPageContent() {
  const courses = usePublishedCourses();
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetWings = courses.map((c) => c.title);

  const [formData, setFormData] = useState({
    full_name: '',
    father_name: '',
    phone_number: '',
    email: '',
    target_wing: targetWings[0] || 'Pakistan Army - PMA Long Course (Commission)',
    password: '',
    confirm_password: ''
  });

  useEffect(() => {
    const courseSlug =
      searchParams.get('course') ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('sf_last_course_slug') : null);
    if (courseSlug) {
      const matched = courses.find((c) => c.slug === courseSlug || String(c.id) === courseSlug);
      if (matched) {
        setFormData((prev) => ({ ...prev, target_wing: matched.title }));
      }
    }
  }, [searchParams]);

  const [wingDropdownOpen, setWingDropdownOpen] = useState(false);
  const wingDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wingDropdownRef.current && !wingDropdownRef.current.contains(e.target as Node)) {
        setWingDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [error, setError] = useState<string | null>(null);
  const [successCadet, setSuccessCadet] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password && formData.password !== formData.confirm_password) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = registerCadet({
        full_name: formData.full_name,
        father_name: formData.father_name,
        phone_number: formData.phone_number,
        email: formData.email,
        target_wing: formData.target_wing,
        password: formData.password
      });

      if (res.success) {
        setSuccessCadet(res.session);
        setIsLoading(false);
      } else {
        setError('Registration could not be completed. Please try again.');
        setIsLoading(false);
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-100 py-4 sm:py-8 px-4 sm:px-6 lg:px-8 flex items-start sm:items-center justify-center">
      <div className="max-w-xl w-full bg-white p-5 sm:p-8 rounded-3xl shadow-2xl border border-slate-200 relative">
        
        {/* Top Header Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-brand via-accent to-brand-light" />

        {/* Success Modal / State */}
        {successCadet ? (
          <div className="text-center py-6 space-y-6 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-accent uppercase tracking-widest">
                Registration Confirmed
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                Welcome Cadet, {successCadet.full_name}!
              </h2>
              <p className="text-xs text-slate-600">
                Your official cadet profile has been generated in Successful Future LMS.
              </p>
            </div>

            {/* Official Cadet Identity Card Preview */}
            <div className="bg-brand text-white p-6 rounded-2xl border border-accent/60 shadow-xl text-left space-y-3 relative overflow-hidden">
              <div className="flex justify-between items-start border-b border-brand-light pb-3">
                <div>
                  <div className="text-[10px] text-accent uppercase tracking-widest font-bold">
                    Official Roll Number
                  </div>
                  <div className="text-2xl font-black text-white tracking-wider">
                    {successCadet.roll_number}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-brand-light text-accent-light">
                  <Shield className="w-6 h-6" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px]">Cadet Name</span>
                  <span className="font-bold text-white">{successCadet.full_name}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">WhatsApp Phone</span>
                  <span className="font-bold text-white">{successCadet.phone_number}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-400 block text-[10px]">Target Commission / Wing</span>
                  <span className="font-bold text-accent">{successCadet.target_wing}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => router.push('/portal/dashboard')}
                className="w-full py-3.5 px-4 bg-brand hover:bg-brand-deep text-accent-light font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Cadet Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/admission-form"
                className="block text-center text-xs font-bold text-brand hover:underline"
              >
                Download / Print Official Roll Number Slip →
              </Link>
            </div>
          </div>
        ) : (
          /* Registration Form */
          <div className="space-y-6">
            <div className="text-center space-y-1.5">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-brand border border-accent flex items-center justify-center shadow-lg">
                <GraduationCap className="w-8 h-8 text-accent" />
              </div>
              <span className="text-[11px] font-bold text-accent uppercase tracking-widest block">
                Admissions 2026–2027 Batches
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                New Cadet Registration
              </h2>
              <p className="text-xs text-slate-500">
                Register to enroll in 41 defense courses, computerized test modules & ISSB guidance
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-red-700 text-xs animate-in fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Cadet Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="e.g. Muhammad Ali"
                      className="w-full px-3.5 py-2.5 pl-9 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                {/* Father Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Father / Guardian Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formData.father_name}
                      onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                      placeholder="e.g. Tariq Mahmood"
                      className="w-full px-3.5 py-2.5 pl-9 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* WhatsApp Phone */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    WhatsApp Phone *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={formData.phone_number}
                      onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                      placeholder="0300 0000000"
                      className="w-full px-3.5 py-2.5 pl-9 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="cadet@gmail.com"
                      className="w-full px-3.5 py-2.5 pl-9 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              {/* Target Defense Wing (Custom Downward Dropdown) */}
              <div ref={wingDropdownRef} className="relative">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Target Armed Forces Wing / Course *
                </label>
                <button
                  type="button"
                  onClick={() => setWingDropdownOpen((prev) => !prev)}
                  className="w-full px-3 py-2.5 text-left text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none flex items-center justify-between gap-2 transition-all hover:bg-white"
                  aria-expanded={wingDropdownOpen}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Compass className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="truncate font-medium text-slate-800">{formData.target_wing}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${wingDropdownOpen ? 'rotate-180 text-brand' : ''}`} />
                </button>

                {wingDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-60 overflow-y-auto p-1.5 space-y-0.5">
                    {targetWings.map((wing) => {
                      const isSelected = formData.target_wing === wing;
                      return (
                        <button
                          key={wing}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, target_wing: wing });
                            setWingDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 transition-all ${
                            isSelected
                              ? 'bg-brand text-white font-bold'
                              : 'text-slate-700 hover:bg-slate-100 font-medium'
                          }`}
                        >
                          <span className="truncate">{wing}</span>
                          {isSelected && <Check className="w-4 h-4 text-accent shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Password Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Create Password *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 pl-9 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={formData.confirm_password}
                      onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 pl-9 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 bg-brand hover:bg-brand-deep text-accent-light font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-98 disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <span>Registering Cadet...</span>
                ) : (
                  <>
                    <span>Generate Cadet Roll Number & Register</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Login Link */}
            <div className="text-center pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-600">
                Already registered with a Roll Number?{' '}
                <Link 
                  href="/login" 
                  className="font-bold text-brand hover:text-accent underline transition-colors"
                >
                  Sign In to Cadet Portal →
                </Link>
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-100 flex items-center justify-center text-gray-500 font-bold">Loading Registration Form...</div>}>
      <RegisterPageContent />
    </Suspense>
  );
}
