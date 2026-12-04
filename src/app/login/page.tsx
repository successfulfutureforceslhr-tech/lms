"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Shield, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  KeyRound,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { loginStudent, loginAdmin, DEMO_CADET } from '@/lib/auth';
import { DEMO_MODE } from '@/lib/constants';
import { useBrand } from '@/lib/site-settings';

export const runtime = 'edge';

export default function LoginPage() {
  const brand = useBrand();
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<'student' | 'admin'>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      if (roleTab === 'student') {
        const res = loginStudent(identifier, password);
        if (res.success) {
          router.push('/portal/dashboard');
        } else {
          setError(res.error || 'Failed to login as student.');
          setIsLoading(false);
        }
      } else {
        const res = loginAdmin(identifier, password);
        if (res.success) {
          router.push('/admin/courses');
        } else {
          setError(res.error || 'Invalid Admin / Officer credentials.');
          setIsLoading(false);
        }
      }
    }, 400);
  };

  const handleDemoStudent = () => {
    setIdentifier(DEMO_CADET.roll_number);
    setPassword('cadet123');
    loginStudent(DEMO_CADET.roll_number, 'cadet123');
    router.push('/portal/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 py-5 sm:py-10 pb-20 sm:pb-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full space-y-4 sm:space-y-6 bg-white p-5 sm:p-8 rounded-3xl shadow-2xl border border-slate-200 relative overflow-hidden">
        
        {/* Top Decorative Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand via-accent to-brand-light" />

        {/* Brand Logo & Title */}
        <div className="text-center space-y-1">
          <div className="mx-auto w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-brand to-brand-dark border border-accent flex items-center justify-center shadow-md">
            <Shield className="w-6 h-6 sm:w-7 sm:h-7 text-accent" />
          </div>
          <span className="text-[10px] font-bold text-accent uppercase tracking-widest block pt-1">
            SUCCESSFUL FUTURE LMS
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {roleTab === 'student' ? 'Cadet Portal Sign In' : 'Officer Command Login'}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500">
            {roleTab === 'student'
              ? 'Access courses, WAT simulator & test reports'
              : 'Authorized academy administrators only'}
          </p>
        </div>

        {/* Role Toggle Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => { setRoleTab('student'); setError(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              roleTab === 'student'
                ? 'bg-brand text-accent-light shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Cadet Student</span>
          </button>
          <button
            type="button"
            onClick={() => { setRoleTab('admin'); setError(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              roleTab === 'admin'
                ? 'bg-brand text-accent-light shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin / Officer</span>
          </button>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-red-700 text-xs animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              {roleTab === 'student' ? 'Roll No / WhatsApp / Email' : 'Admin Username / Email'}
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={roleTab === 'student' ? 'e.g. SF-2026-7841 or email' : 'admin@your-domain.com'}
                className="w-full px-4 py-2.5 pl-10 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                Password / Pin
              </label>
              {roleTab === 'student' && (
                <a
                  href={`https://wa.me/${brand.phoneRaw}?text=${encodeURIComponent('Assalam-o-Alaikum Mentor, I forgot my Cadet LMS password.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-brand hover:underline whitespace-nowrap"
                >
                  Forgot Password?
                </a>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-2.5 pl-10 pr-10 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all"
              />
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-brand hover:bg-brand-deep text-accent-light font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-98 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to {roleTab === 'student' ? 'Cadet Portal' : 'Admin Suite'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Access (hidden when NEXT_PUBLIC_DEMO_MODE=false) */}
        {DEMO_MODE && (
        <div className="pt-2 border-t border-slate-200">
          <div className="text-center text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-2.5">
            Quick 1-Click Test Access
          </div>
          <div className="grid grid-cols-1 gap-2 pb-1">
            <button
              type="button"
              onClick={handleDemoStudent}
              className="px-2.5 py-2.5 text-[11px] sm:text-xs font-semibold rounded-lg bg-brand-tint text-brand border border-brand/20 hover:bg-blue-100 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand shrink-0" />
              <span>Demo Cadet</span>
            </button>
          </div>
        </div>
        )}

        {/* Registration Footer CTA */}
        {roleTab === 'student' && (
          <div className="text-center pt-2">
            <p className="text-xs text-slate-600">
              New Cadet seeking admission?{' '}
              <Link 
                href="/register" 
                className="font-bold text-brand hover:text-accent underline transition-colors"
              >
                Register for 2026-2027 Batches →
              </Link>
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
