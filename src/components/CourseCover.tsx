import React from 'react';
import { Shield, Plane, Anchor, Brain, Target, GraduationCap, BookOpen, Medal } from 'lucide-react';
import { CourseCategory } from '@/types';

export const CATEGORY_META: Record<
  CourseCategory,
  { label: string; gradient: string; icon: React.ComponentType<{ className?: string }> }
> = {
  issb: { label: 'ISSB Master', gradient: 'from-orange-500 via-rose-500 to-rose-700', icon: Medal },
  initial_prep: { label: 'Initial Tests', gradient: 'from-violet-500 via-indigo-600 to-indigo-800', icon: Brain },
  army: { label: 'Pakistan Army', gradient: 'from-blue-600 via-blue-700 to-brand-dark', icon: Shield },
  navy: { label: 'Pakistan Navy', gradient: 'from-sky-500 via-blue-700 to-slate-900', icon: Anchor },
  paf: { label: 'PAF Air Force', gradient: 'from-cyan-500 via-sky-600 to-blue-800', icon: Plane },
  cadet_college: { label: 'Cadet Colleges', gradient: 'from-emerald-500 via-teal-600 to-teal-800', icon: Target },
  entry_test: { label: 'Entry Tests', gradient: 'from-fuchsia-500 via-purple-600 to-purple-800', icon: GraduationCap },
  academics: { label: 'School & College', gradient: 'from-amber-500 via-orange-600 to-red-700', icon: BookOpen }
};

interface CourseCoverProps {
  category: CourseCategory;
  className?: string;
  children?: React.ReactNode;
}

/** Gradient cover used instead of photo thumbnails (no image files required). */
export default function CourseCover({ category, className = '', children }: CourseCoverProps) {
  const meta = CATEGORY_META[category] || CATEGORY_META.army;
  const Icon = meta.icon;
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${meta.gradient} ${className}`}>
      <div className="absolute inset-0 bg-dots opacity-70" />
      <Icon className="absolute -right-4 -bottom-5 w-28 h-28 text-white/15" />
      <div className="absolute left-4 top-4 w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/25">
        <Icon className="w-5 h-5 text-white" />
      </div>
      {children}
    </div>
  );
}
