"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import CourseDetailClient from '@/components/CourseDetailClient';
import { getManagedCourses } from '@/lib/admin-store';
import type { Course } from '@/types';

/**
 * Courses created in the admin panel live in browser storage, so they cannot be
 * pre-rendered. This looks the slug up on the client and renders the normal course page.
 */
export default function CustomCourseLoader({ slug }: { slug: string }) {
  const [state, setState] = useState<{ loading: boolean; course?: Course }>({ loading: true });

  useEffect(() => {
    const course = getManagedCourses().find((c) => c.slug === slug && c.is_published === 1);
    setState({ loading: false, course });
  }, [slug]);

  if (state.loading) {
    return <div className="py-24 text-center text-gray-500 font-bold">Loading course...</div>;
  }
  if (!state.course) {
    return (
      <div className="py-24 text-center space-y-4">
        <h1 className="text-2xl font-black text-gray-900">Course not found</h1>
        <p className="text-sm text-gray-600">This course does not exist or is not published yet.</p>
        <Link href="/courses" className="inline-block bg-brand text-white font-bold px-5 py-2.5 rounded-xl text-sm">
          Browse all courses
        </Link>
      </div>
    );
  }
  return <CourseDetailClient course={state.course} />;
}
