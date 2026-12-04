"use client";

/**
 * RANDOM QUESTION SELECTION (driven by the admin's per-category limits)
 * ---------------------------------------------------------------
 * - Full exam  : for every category, `examLimit` random questions (0 = skip category)
 * - QuizBank   : `quizLimit` random questions from one category
 * Limits are always clamped to the number of questions the bank really holds.
 */
import type { ModuleKey, QuizQuestion } from '@/types';
import { VERBAL_500_BANK } from '@/lib/verbal-questions-bank';
import { NON_VERBAL_52_BANK } from '@/lib/non-verbal-questions-bank';
import { MATRIC_ACADEMIC_QUESTIONS, INTER_ACADEMIC_QUESTIONS } from '@/lib/academic-questions-data';
import {
  MODULE_CATEGORIES,
  getModuleConfig,
  getCategoryConfig,
  academicCategoryKeyFromLabel,
  type ModuleCategoryDef
} from '@/lib/test-modules';

/** Which module a quiz page belongs to (null = not a module quiz, e.g. WAT). */
export function moduleForQuizId(quizId: number): ModuleKey | null {
  if (quizId === 1) return 'verbal';
  if (quizId === 2) return 'non_verbal';
  if (quizId === 3 || quizId === 4) return 'academic';
  return null;
}

/** Question count the quiz title / timer was designed for. */
export const DEFAULT_EXAM_QUESTIONS: Record<number, number> = { 1: 100, 2: 52, 3: 50, 4: 50 };

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** All bank questions for one category, already shaped as QuizQuestion. */
function poolFor(module: ModuleKey, def: ModuleCategoryDef): QuizQuestion[] {
  if (module === 'verbal') {
    return VERBAL_500_BANK.filter((q) => String(q.category_id) === def.key).map((q) => ({
      id: q.id,
      quiz_id: 1,
      category: q.category,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      explanation: q.explanation,
      order_index: 0
    }));
  }
  if (module === 'non_verbal') {
    return NON_VERBAL_52_BANK.filter((q) => String(q.category_id) === def.key).map((q) => ({
      id: q.id,
      quiz_id: 2,
      category: q.category,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      explanation: q.explanation,
      question_image_url: q.question_image_url,
      option_a_image_url: q.option_a_image_url,
      option_b_image_url: q.option_b_image_url,
      option_c_image_url: q.option_c_image_url,
      option_d_image_url: q.option_d_image_url,
      order_index: 0
    }));
  }
  const source = def.quizId === 3 ? MATRIC_ACADEMIC_QUESTIONS : INTER_ACADEMIC_QUESTIONS;
  return source
    .filter((q) => academicCategoryKeyFromLabel(q.category || '') === def.key)
    .map((q) => ({ ...q, order_index: 0 }));
}

function numbered(questions: QuizQuestion[], quizId: number): QuizQuestion[] {
  return questions.map((q, i) => ({ ...q, quiz_id: quizId, order_index: i + 1 }));
}

/** Pick `limit` random questions; when the limit covers the whole pool keep the bank's own order. */
function pick(pool: QuizQuestion[], limit: number): QuizQuestion[] {
  if (limit <= 0) return [];
  return limit >= pool.length ? pool : shuffle(pool).slice(0, limit);
}

/** Full exam for a quiz page (1 verbal, 2 non-verbal, 3 matric, 4 inter). */
export function getExamQuestions(quizId: number): QuizQuestion[] {
  const module = moduleForQuizId(quizId);
  if (!module) return [];
  const config = getModuleConfig(module);
  const out: QuizQuestion[] = [];
  for (const def of MODULE_CATEGORIES[module]) {
    if (def.quizId !== quizId) continue;
    out.push(...pick(poolFor(module, def), config[def.key].examLimit));
  }
  return numbered(out, quizId);
}

/** QuizBank for one category (module + category key). */
export function getCategoryQuizQuestions(module: ModuleKey, categoryKey: string): QuizQuestion[] {
  const def = MODULE_CATEGORIES[module].find((c) => c.key === categoryKey);
  if (!def) return [];
  const limit = getCategoryConfig(module, categoryKey).quizLimit;
  // QuizBank questions are always served in random order, even when the limit covers the whole pool
  return numbered(shuffle(poolFor(module, def)).slice(0, limit), def.quizId);
}

export function categoryTitle(module: ModuleKey, categoryKey: string): string {
  return MODULE_CATEGORIES[module].find((c) => c.key === categoryKey)?.title || '';
}

export interface PlanRow {
  key: string;
  title: string;
  count: number;
}

/** What the start screen lists: how many questions each category contributes. */
export function getQuizPlan(quizId: number, categoryKey?: string): PlanRow[] {
  const module = moduleForQuizId(quizId);
  if (!module) return [];
  const config = getModuleConfig(module);
  return MODULE_CATEGORIES[module]
    .filter((def) => def.quizId === quizId && (!categoryKey || def.key === categoryKey))
    .map((def) => {
      const pool = poolFor(module, def).length;
      const limit = categoryKey ? config[def.key].quizLimit : config[def.key].examLimit;
      return { key: def.key, title: def.title, count: Math.min(limit, pool) };
    })
    .filter((row) => row.count > 0);
}
