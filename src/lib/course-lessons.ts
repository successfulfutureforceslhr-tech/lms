import type { Course, Lesson, ModuleKey } from '@/types';
import { SAMPLE_LESSONS } from '@/lib/courses-data';
import {
  MODULE_CATEGORIES,
  MODULE_KEYS,
  MODULE_META,
  getCourseModules,
  getModuleConfig,
  parseVideoSource
} from '@/lib/test-modules';

// Stable lesson ids (course progress is stored per lesson id). Non-verbal keeps its original 8000+n ids.
const ID_BASE: Record<ModuleKey, number> = { verbal: 7000, non_verbal: 8000, academic: 9000 };

/**
 * Lectures of a course = its own lectures + one lecture per category video of every
 * linked module (Verbal / Non-Verbal / Academic) that has a video link in the admin panel.
 * `defaultsOnly` ignores browser storage so the first (server-matching) render is stable.
 */
export function getCourseLessons(course: Course, defaultsOnly = false): Lesson[] {
  const modules = getCourseModules(course);
  const moduleLessons: Lesson[] = [];

  for (const key of MODULE_KEYS) {
    if (!modules[key]) continue;
    const config = getModuleConfig(key, { defaultsOnly });
    MODULE_CATEGORIES[key].forEach((def, idx) => {
      const cfg = config[def.key];
      const source = parseVideoSource(cfg.videoUrl);
      if (source.kind === 'none' || source.kind === 'invalid') return;
      moduleLessons.push({
        id: ID_BASE[key] + (key === 'non_verbal' ? Number(def.key) : idx + 1),
        course_id: course.id,
        title: cfg.videoTitle || `${MODULE_META[key].label} Lecture: ${def.title}`,
        order_index: 0,
        video_url: cfg.videoUrl,
        is_free_preview: 0,
        duration_minutes: cfg.videoMinutes,
        module: key,
        category_key: def.key
      });
    });
  }

  const own = SAMPLE_LESSONS[course.id];
  let lessons: Lesson[];

  if (own) {
    lessons = [...own, ...moduleLessons];
  } else if (moduleLessons.length > 0) {
    // No hand-made lectures: the first module lecture is the course's free Lecture 1
    lessons = moduleLessons.map((l, i) => (i === 0 ? { ...l, is_free_preview: 1 } : l));
  } else {
    lessons = [
      {
        id: 9001,
        course_id: course.id,
        title: `Lecture 1: ${course.title} Comprehensive Overview & Test Syllabus (Free Demo)`,
        order_index: 1,
        video_url: '/videos/non-verbal/cat_1_pattern_series.mp4',
        is_free_preview: 1,
        duration_minutes: 4
      }
    ];
  }

  return lessons.map((l, i) => ({ ...l, order_index: i + 1 }));
}
