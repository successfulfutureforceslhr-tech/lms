import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, GraduationCap, Play, Users } from 'lucide-react';
import { Course } from '@/types';
import CourseCover, { CATEGORY_META } from './CourseCover';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  const discountPercent = course.regular_price > course.sale_price
    ? Math.round(((course.regular_price - course.sale_price) / course.regular_price) * 100)
    : 0;
  const meta = CATEGORY_META[course.category];

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group bg-white rounded-3xl border border-slate-200/80 shadow-card hover:shadow-soft hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <CourseCover category={course.category} className="h-32">
        <span className="absolute left-4 bottom-3 text-[10px] font-bold uppercase tracking-widest text-white/90">
          {meta?.label}
        </span>
        {discountPercent > 0 && (
          <span className="absolute right-3 top-3 bg-white text-accent-dark text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow">
            {discountPercent}% OFF
          </span>
        )}
      </CourseCover>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display font-bold text-slate-900 text-[15px] leading-snug line-clamp-2 group-hover:text-brand transition-colors">
          {course.title}
        </h3>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5 text-brand-light" />
            {course.qualification}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-brand-light" />
            {course.target_gender}
          </span>
        </div>

        <p className="mt-3 text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {course.syllabus_summary || 'Video lectures, PDF notes and computerized mock tests.'}
        </p>

        <div className="mt-auto pt-5 flex items-end justify-between gap-3">
          <div>
            {course.regular_price > course.sale_price && (
              <div className="text-[11px] text-slate-400 line-through leading-none mb-1">
                PKR {course.regular_price.toLocaleString()}
              </div>
            )}
            <div className="text-lg font-black text-brand leading-none">
              PKR {course.sale_price.toLocaleString()}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
            <Play className="w-3 h-3 fill-emerald-600 text-emerald-600" /> Free Lecture 1
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-tint group-hover:bg-brand group-hover:text-white text-brand text-xs font-bold px-4 py-2.5 transition-colors">
          <span>View course details</span>
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>
    </Link>
  );
}
