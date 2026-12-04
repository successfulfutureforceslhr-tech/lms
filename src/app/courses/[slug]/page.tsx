import React from 'react';
import CourseDetailClient from '@/components/CourseDetailClient';
import CustomCourseLoader from '@/components/CustomCourseLoader';
import { INITIAL_COURSES } from '@/lib/courses-data';

export const runtime = 'edge';

export function generateStaticParams() {
  return INITIAL_COURSES.map((course) => ({
    slug: course.slug,
  }));
}

interface PageProps {
  params: {
    slug: string;
  };
}

export default function CourseDetailPage({ params }: PageProps) {
  const { slug } = params;
  const course = INITIAL_COURSES.find((c) => c.slug === slug);

  // Courses created in the admin panel are resolved in the browser
  if (!course) {
    return <CustomCourseLoader slug={slug} />;
  }

  return <CourseDetailClient course={course} />;
}
