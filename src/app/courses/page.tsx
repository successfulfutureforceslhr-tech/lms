"use client";

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import CourseCard from '@/components/CourseCard';
import { usePublishedCourses } from '@/lib/admin-store';
import { Search, Filter, Shield, BookOpen, Check, Plane, Anchor } from 'lucide-react';
import { CourseCategory, TargetGender } from '@/types';

function CoursesContent() {
  const courses = usePublishedCourses();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('cat') || 'all';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedGender, setSelectedGender] = useState<string>('all');

  useEffect(() => {
    setSelectedCategory(searchParams.get('cat') || 'all');
  }, [searchParams]);

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'issb', label: 'ISSB Master Preparation' },
    { id: 'initial_prep', label: 'Initial Tests (Intelligence & Academic)' },
    { id: 'army', label: 'Pakistan Army' },
    { id: 'navy', label: 'Pakistan Navy' },
    { id: 'paf', label: 'Pakistan Air Force (PAF)' },
    { id: 'cadet_college', label: 'Cadet & Military Colleges' },
    { id: 'entry_test', label: 'Entry Tests (MDCAT/ECAT/LAT)' },
    { id: 'academics', label: 'School & College Coaching' }
  ];

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (course.syllabus_summary && course.syllabus_summary.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCat = selectedCategory === 'all' || course.category === selectedCategory;
      const matchesGender = selectedGender === 'all' || course.target_gender === selectedGender || course.target_gender === 'Both';

      return matchesSearch && matchesCat && matchesGender;
    });
  }, [courses, searchQuery, selectedCategory, selectedGender]);

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Header */}
        <div className="bg-gradient-to-br from-brand-deep via-brand-dark to-brand text-white p-8 sm:p-12 rounded-[2rem] shadow-soft relative overflow-hidden">
          <div className="absolute inset-0 bg-dots opacity-60" />
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-accent/25 blur-3xl" />
          <div className="max-w-2xl relative z-10 space-y-3">
            <span className="text-xs text-accent uppercase tracking-widest font-bold">
              Course Directory
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              All {courses.length} Defence & Academic Courses
            </h1>
            <p className="text-sm text-gray-200">
              Browse syllabus guidelines, free preview lectures, and computerized testing prep for every commission and non-commission trade in Pakistan Armed Forces.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search Box */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses (e.g. PMA, GD Pilot, PN Cadet)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand focus:ring-1 focus:ring-brand outline-none text-sm"
              />
            </div>

            {/* Gender Filter */}
            <div className="flex items-center justify-between sm:justify-start gap-2 w-full md:w-auto">
              <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">Target Gender:</span>
              <div className="flex gap-1.5">
                {['all', 'Boys', 'Girls'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGender(g)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      selectedGender === g
                        ? 'bg-brand text-white shadow-sm'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {g === 'all' ? 'All' : g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Armed Forces Quick Filter Buttons (Army, Air Force, Navy) */}
          <div className="pt-3 border-t border-gray-100">
            <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full">
              {[
                { id: 'army', label: 'Army', icon: Shield },
                { id: 'paf', label: 'Air Force', icon: Plane },
                { id: 'navy', label: 'Navy', icon: Anchor },
              ].map((force) => {
                const Icon = force.icon;
                const isActive = selectedCategory === force.id;
                return (
                  <button
                    key={force.id}
                    type="button"
                    onClick={() => setSelectedCategory(isActive ? 'all' : force.id)}
                    className={`min-w-0 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                      isActive
                        ? 'bg-brand text-white border-brand shadow-sm'
                        : 'bg-slate-50 text-gray-800 border-gray-200 hover:border-brand hover:bg-white'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isActive ? 'text-accent' : 'text-brand'}`} />
                    <span className="truncate">{force.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-brand text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Course Cards Grid */}
        <div className="space-y-4">
          <div className="text-xs text-gray-500 font-semibold">
            Showing <strong className="text-gray-900">{filteredCourses.length}</strong> available courses
          </div>

          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border border-gray-200">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-800">No courses match your search</h3>
              <p className="text-sm text-gray-500 mt-1">Try clearing your filters or search terms.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen py-16 text-center text-gray-500">
        Loading Courses Catalog...
      </div>
    }>
      <CoursesContent />
    </Suspense>
  );
}
