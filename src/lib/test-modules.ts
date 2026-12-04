/**
 * TEST MODULES  (Verbal / Non-Verbal / Academic)
 * ---------------------------------------------------------------
 * Each module has categories. For every category the admin can set:
 *   - a lecture video link (direct file, YouTube, Vimeo or Google Drive)
 *   - the random-question limit for the category QuizBank
 *   - the random-question limit this category contributes to the full exam
 * A course "links" to modules (course.modules); linked modules show their
 * category lectures (video -> PDF -> QuizBank) inside the course.
 *
 * Storage: localStorage (same demo-level approach as the other admin tools).
 * This file must stay light: it does NOT import the question banks.
 */
import type { Course, ModuleKey, CourseModules } from '@/types';

export type { ModuleKey, CourseModules };

export const MODULE_KEYS: ModuleKey[] = ['verbal', 'non_verbal', 'academic'];

export const VERBAL_REASONING_TYPES = [
  'Number + Alphabetical series (same concept)',
  'Days reasoning',
  'Age reasoning',
  'Direction reasoning',
  'Percentage reasoning',
  'Dozen reasoning',
  'Speed, distance, time',
  'Arithmetic + comparison',
  'Blood relations',
  'Analogy + logical reasoning'
];

export const NON_VERBAL_REASONING_TYPES = [
  'Pattern Series Completion',
  'Analogy of Figures',
  'Odd Figure Out (Classification)',
  'Matrix & Pattern Completion',
  'Spatial Rotation & Orientation',
  'Mirror & Water Reflection',
  'Embedded & Hidden Figures',
  'Paper Folding & Cutting',
  'Dot Situation Logic',
  'Figure Formation & Grouping'
];

export interface ModuleMeta {
  key: ModuleKey;
  label: string;
  short: string;
  description: string;
  /** Printable PDF guide page for this module. */
  pdfPath: string;
}

export const MODULE_META: Record<ModuleKey, ModuleMeta> = {
  verbal: {
    key: 'verbal',
    label: 'Verbal',
    short: 'V',
    description: 'Verbal intelligence: series, reasoning, analogies, blood relations and more.',
    pdfPath: '/tests/verbal-pdf'
  },
  non_verbal: {
    key: 'non_verbal',
    label: 'Non-Verbal',
    short: 'NV',
    description: 'Non-verbal / visual intelligence: patterns, matrices, rotations, reflections.',
    pdfPath: '/tests/non-verbal-pdf'
  },
  academic: {
    key: 'academic',
    label: 'Academic',
    short: 'A',
    description: 'Academic tests: English, Mathematics, Science, Pakistan Studies and Defense GK.',
    pdfPath: '/tests/academic-pdf'
  }
};

export interface ModuleCategoryDef {
  /** Stable key (used in URLs and storage). */
  key: string;
  title: string;
  /** Optional sub-group label (e.g. Matric / Intermediate for academics). */
  group?: string;
  /** Which quiz page runs this category (/tests/quiz/<quizId>). */
  quizId: number;
  /** Questions currently available in the bank (display only; selection always clamps). */
  poolSize: number;
  defaults: CategoryConfig;
}

export interface CategoryConfig {
  videoUrl: string;
  videoTitle: string;
  videoMinutes: number;
  /** Random questions in the category QuizBank (step 3 of a course lecture). */
  quizLimit: number;
  /** Random questions this category adds to the full exam. 0 = leave out of the exam. */
  examLimit: number;
}

// Non-verbal demo lectures that ship with the original project (files are in public/videos/non-verbal)
const NV_VIDEOS: Record<string, { url: string; title: string }> = {
  '1': { url: '/videos/non-verbal/cat_1_pattern_series.mp4', title: 'Non-Verbal Lecture 1 (Urdu AI): Pattern Series Completion (10 Solved Qs)' },
  '2': { url: '/videos/non-verbal/cat_2_analogy_of_figures.mp4', title: 'Non-Verbal Lecture 2 (Urdu AI): Analogy of Figures (10 Solved Qs)' },
  '4': { url: '/videos/non-verbal/cat_4_matrix_completion.mp4', title: 'Non-Verbal Lecture 3 (Urdu AI): Matrix & Pattern Completion (10 Solved Qs)' },
  '5': { url: '/videos/non-verbal/cat_5_spatial_rotation.mp4', title: 'Non-Verbal Lecture 4 (Urdu AI): Spatial Rotation & Orientation (10 Solved Qs)' },
  '6': { url: '/videos/non-verbal/cat_6_mirror_water_reflection.mp4', title: 'Non-Verbal Lecture 5 (Urdu AI): Mirror & Water Reflection (10 Solved Qs)' },
  '7': { url: '/videos/non-verbal/cat_7_embedded_figures.mp4', title: 'Non-Verbal Lecture 6 (Urdu AI): Embedded & Hidden Figures (10 Solved Qs)' },
  '8': { url: '/videos/non-verbal/cat_8_paper_folding_cutting.mp4', title: 'Non-Verbal Lecture 7 (Urdu AI): Paper Folding & Cutting (10 Solved Qs)' },
  '9': { url: '/videos/non-verbal/cat_9_dot_situation_logic.mp4', title: 'Non-Verbal Lecture 8 (Urdu AI): Dot Situation Logic (10 Solved Qs)' },
  '10': { url: '/videos/non-verbal/cat_10_figure_formation.mp4', title: 'Non-Verbal Lecture 9 (Urdu AI): Figure Formation & Grouping (10 Solved Qs)' }
};

const NV_POOL = [50, 21, 21, 27, 20, 29, 20, 20, 20, 20];
// Default non-verbal exam = 52 questions (matches the exam title/timer); admin can change per category
const NV_EXAM = [6, 6, 5, 5, 5, 5, 5, 5, 5, 5];

const VERBAL_DEFS: ModuleCategoryDef[] = VERBAL_REASONING_TYPES.map((title, i) => ({
  key: String(i + 1),
  title,
  quizId: 1,
  poolSize: 50,
  defaults: { videoUrl: '', videoTitle: '', videoMinutes: 10, quizLimit: 20, examLimit: 10 }
}));

const NON_VERBAL_DEFS: ModuleCategoryDef[] = NON_VERBAL_REASONING_TYPES.map((title, i) => {
  const key = String(i + 1);
  const video = NV_VIDEOS[key];
  return {
    key,
    title,
    quizId: 2,
    poolSize: NV_POOL[i],
    defaults: {
      videoUrl: video?.url || '',
      videoTitle: video?.title || '',
      videoMinutes: video ? 4 : 10,
      quizLimit: 20,
      examLimit: NV_EXAM[i]
    }
  };
});

function academicDef(key: string, title: string, group: string, quizId: number, pool: number): ModuleCategoryDef {
  return {
    key,
    title,
    group,
    quizId,
    poolSize: pool,
    defaults: { videoUrl: '', videoTitle: '', videoMinutes: 10, quizLimit: Math.min(10, pool), examLimit: pool }
  };
}

const ACADEMIC_DEFS: ModuleCategoryDef[] = [
  academicDef('matric-english', 'Matric English', 'Matric Level', 3, 10),
  academicDef('matric-mathematics', 'Matric Mathematics', 'Matric Level', 3, 10),
  academicDef('matric-science-physics', 'Matric Science & Physics', 'Matric Level', 3, 10),
  academicDef('matric-pakistan-studies', 'Matric Pakistan Studies', 'Matric Level', 3, 10),
  academicDef('matric-islamic-studies-gk', 'Matric Islamic Studies & GK', 'Matric Level', 3, 10),
  academicDef('inter-physics', 'Inter Physics', 'Intermediate Level', 4, 15),
  academicDef('inter-mathematics', 'Inter Mathematics', 'Intermediate Level', 4, 15),
  academicDef('inter-english', 'Inter English', 'Intermediate Level', 4, 10),
  academicDef('inter-defense-gk', 'Inter Defense & GK', 'Intermediate Level', 4, 10)
];

export const MODULE_CATEGORIES: Record<ModuleKey, ModuleCategoryDef[]> = {
  verbal: VERBAL_DEFS,
  non_verbal: NON_VERBAL_DEFS,
  academic: ACADEMIC_DEFS
};

/** Maps an academic question's `category` label (as stored in the bank) to its category key. */
export function academicCategoryKeyFromLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getCategoryDef(module: ModuleKey, key: string): ModuleCategoryDef | undefined {
  return MODULE_CATEGORIES[module].find((c) => c.key === key);
}

/* ------------------------------------------------------------------ */
/* Config store                                                        */
/* ------------------------------------------------------------------ */

export type ModuleConfig = Record<string, CategoryConfig>;
type ModuleConfigStore = Partial<Record<ModuleKey, Record<string, Partial<CategoryConfig>>>>;

const MODULE_CONFIG_KEY = 'sf_module_config';
export const MODULES_UPDATED_EVENT = 'sf_modules_updated';

function readStore(): ModuleConfigStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(MODULE_CONFIG_KEY);
    return raw ? (JSON.parse(raw) as ModuleConfigStore) : {};
  } catch {
    return {};
  }
}

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeCategoryConfig(input: Partial<CategoryConfig>, defaults: CategoryConfig): CategoryConfig {
  return {
    videoUrl: typeof input.videoUrl === 'string' ? input.videoUrl.trim() : defaults.videoUrl,
    videoTitle: typeof input.videoTitle === 'string' ? input.videoTitle.trim().slice(0, 160) : defaults.videoTitle,
    videoMinutes: clampInt(input.videoMinutes, 1, 600, defaults.videoMinutes),
    quizLimit: clampInt(input.quizLimit, 1, 500, defaults.quizLimit),
    examLimit: clampInt(input.examLimit, 0, 500, defaults.examLimit)
  };
}

export function getModuleConfig(module: ModuleKey, opts?: { defaultsOnly?: boolean }): ModuleConfig {
  const saved = opts?.defaultsOnly ? {} : readStore()[module] || {};
  const out: ModuleConfig = {};
  for (const def of MODULE_CATEGORIES[module]) {
    // An explicitly saved empty video link stays empty (it does not fall back to the default video)
    out[def.key] = sanitizeCategoryConfig(saved[def.key] || {}, def.defaults);
  }
  return out;
}

export function getCategoryConfig(module: ModuleKey, key: string): CategoryConfig {
  const def = getCategoryDef(module, key);
  const base: CategoryConfig =
    def?.defaults || { videoUrl: '', videoTitle: '', videoMinutes: 10, quizLimit: 20, examLimit: 10 };
  const saved = readStore()[module]?.[key];
  return saved ? sanitizeCategoryConfig(saved, base) : base;
}

export function saveModuleConfig(module: ModuleKey, config: ModuleConfig): void {
  if (typeof window === 'undefined') return;
  const store = readStore();
  const clean: Record<string, Partial<CategoryConfig>> = {};
  for (const def of MODULE_CATEGORIES[module]) {
    const input = config[def.key];
    if (input) clean[def.key] = sanitizeCategoryConfig(input, def.defaults);
  }
  store[module] = clean;
  localStorage.setItem(MODULE_CONFIG_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(MODULES_UPDATED_EVENT));
}

export function resetModuleConfig(module: ModuleKey): void {
  if (typeof window === 'undefined') return;
  const store = readStore();
  delete store[module];
  localStorage.setItem(MODULE_CONFIG_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(MODULES_UPDATED_EVENT));
}

/** Total questions the full exam will serve for a module (clamped to what the bank holds). */
export function getExamTotal(module: ModuleKey, quizId?: number): number {
  const cfg = getModuleConfig(module);
  return MODULE_CATEGORIES[module]
    .filter((d) => quizId === undefined || d.quizId === quizId)
    .reduce((sum, d) => sum + Math.min(cfg[d.key].examLimit, d.poolSize), 0);
}

/* ------------------------------------------------------------------ */
/* Course <-> module links                                             */
/* ------------------------------------------------------------------ */

/** Defaults used until the admin saves explicit links on a course. */
export function getDefaultCourseModules(course: Pick<Course, 'id' | 'category'>): Record<ModuleKey, boolean> {
  if (course.id === 2) return { verbal: true, non_verbal: true, academic: false };
  if (course.id === 3) return { verbal: false, non_verbal: false, academic: true };
  switch (course.category) {
    case 'issb':
      return { verbal: false, non_verbal: false, academic: false };
    case 'army':
    case 'navy':
    case 'paf':
    case 'initial_prep':
      return { verbal: true, non_verbal: true, academic: true };
    default:
      return { verbal: false, non_verbal: false, academic: true };
  }
}

export function getCourseModules(course: Pick<Course, 'id' | 'category' | 'modules'>): Record<ModuleKey, boolean> {
  const defaults = getDefaultCourseModules(course);
  if (!course.modules) return defaults;
  return {
    verbal: course.modules.verbal ?? defaults.verbal,
    non_verbal: course.modules.non_verbal ?? defaults.non_verbal,
    academic: course.modules.academic ?? defaults.academic
  };
}

/* ------------------------------------------------------------------ */
/* Video links                                                         */
/* ------------------------------------------------------------------ */

export type VideoKind = 'none' | 'file' | 'youtube' | 'vimeo' | 'drive' | 'invalid';

export interface VideoSource {
  kind: VideoKind;
  /** URL to put in <video src> (file) or <iframe src> (embeds). */
  src: string;
  /** True when it plays inside an iframe (no "ended" event available). */
  isEmbed: boolean;
}

/**
 * Understands what an admin pastes into a "video link" box.
 * Only http(s) links and site-relative paths are accepted.
 */
export function parseVideoSource(raw: string | undefined | null): VideoSource {
  const value = (raw || '').trim();
  if (!value) return { kind: 'none', src: '', isEmbed: false };

  if (value.startsWith('/') && !value.startsWith('//')) {
    return { kind: 'file', src: value, isEmbed: false };
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { kind: 'invalid', src: '', isEmbed: false };
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return { kind: 'invalid', src: '', isEmbed: false };
  }

  const host = url.hostname.replace(/^www\.|^m\./, '');

  // YouTube
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be') {
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/')[1] || '';
    else if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
    else {
      const m = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/);
      if (m) id = m[1];
    }
    if (/^[\w-]{6,}$/.test(id)) {
      return {
        kind: 'youtube',
        src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`,
        isEmbed: true
      };
    }
    return { kind: 'invalid', src: '', isEmbed: false };
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = url.pathname.match(/(\d{5,})/);
    if (m) return { kind: 'vimeo', src: `https://player.vimeo.com/video/${m[1]}`, isEmbed: true };
    return { kind: 'invalid', src: '', isEmbed: false };
  }

  // Google Drive
  if (host === 'drive.google.com') {
    const m = url.pathname.match(/\/file\/d\/([\w-]+)/);
    const id = m?.[1] || url.searchParams.get('id') || '';
    if (/^[\w-]{10,}$/.test(id)) {
      return { kind: 'drive', src: `https://drive.google.com/file/d/${id}/preview`, isEmbed: true };
    }
    return { kind: 'invalid', src: '', isEmbed: false };
  }

  // Anything else: treat as a direct video file URL
  return { kind: 'file', src: url.toString(), isEmbed: false };
}

export const VIDEO_KIND_LABEL: Record<VideoKind, string> = {
  none: 'No video',
  file: 'Direct video file',
  youtube: 'YouTube',
  vimeo: 'Vimeo',
  drive: 'Google Drive',
  invalid: 'Link not recognised'
};
