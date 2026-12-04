"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { Save, RotateCcw, Video, ExternalLink, AlertCircle, CheckCircle2, Layers, BookOpen } from 'lucide-react';
import type { Course, ModuleKey } from '@/types';
import {
  MODULE_CATEGORIES,
  MODULE_META,
  VIDEO_KIND_LABEL,
  getCourseModules,
  getModuleConfig,
  parseVideoSource,
  resetModuleConfig,
  saveModuleConfig,
  type CategoryConfig,
  type ModuleConfig
} from '@/lib/test-modules';

const inputCls = 'w-full px-3 py-2 rounded-lg border border-gray-300 text-xs bg-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none';

interface Props {
  module: ModuleKey;
  courses: Course[];
  onToast: (message: string) => void;
}

/**
 * One admin tab per module (Verbal / Non-Verbal / Academic).
 * Every category gets a lecture video link and its random-question limits.
 */
export default function ModuleManager({ module, courses, onToast }: Props) {
  const meta = MODULE_META[module];
  const categories = MODULE_CATEGORIES[module];
  const [config, setConfig] = useState<ModuleConfig>(() => getModuleConfig(module, { defaultsOnly: true }));
  const [dirty, setDirty] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Load the saved values (client only) and reload when the tab switches to another module
  useEffect(() => {
    setConfig(getModuleConfig(module));
    setDirty(false);
    setConfirmReset(false);
  }, [module]);

  const linkedCourses = useMemo(() => courses.filter((c) => getCourseModules(c)[module]), [courses, module]);

  const update = (key: string, patch: Partial<CategoryConfig>) => {
    setConfig((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
    setDirty(true);
  };

  const examTotal = categories.reduce((sum, c) => sum + Math.min(config[c.key]?.examLimit ?? 0, c.poolSize), 0);
  const videoCount = categories.filter((c) => {
    const k = parseVideoSource(config[c.key]?.videoUrl).kind;
    return k !== 'none' && k !== 'invalid';
  }).length;
  const invalidVideos = categories.filter((c) => parseVideoSource(config[c.key]?.videoUrl).kind === 'invalid');

  const save = () => {
    if (invalidVideos.length > 0) {
      onToast(`Fix the video link of "${invalidVideos[0].title}" first.`);
      return;
    }
    saveModuleConfig(module, config);
    setConfig(getModuleConfig(module));
    setDirty(false);
    onToast(`${meta.label} settings saved. Courses linked to ${meta.label} are updated.`);
  };

  const reset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetModuleConfig(module);
    setConfig(getModuleConfig(module));
    setDirty(false);
    setConfirmReset(false);
    onToast(`${meta.label} settings reset to defaults.`);
  };

  let lastGroup: string | undefined;

  return (
    <div className="space-y-5" data-testid={`module-${module}`}>
      {/* Summary */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-accent-dark" />
              <h3 className="text-lg font-black text-gray-900">{meta.label} Module</h3>
            </div>
            <p className="text-xs text-gray-500">{meta.description}</p>
            <p className="text-xs text-gray-500">
              For every category set a <strong>lecture video link</strong> and how many <strong>random questions</strong> the
              category QuizBank and the full exam should use. A course shows these lectures when this module is ticked in the
              course&apos;s Add/Edit form.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={reset}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl border ${
                confirmReset ? 'bg-red-50 border-red-300 text-red-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{confirmReset ? 'Click again to confirm reset' : 'Reset to defaults'}</span>
            </button>
            <button
              type="button"
              onClick={save}
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-light text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm"
            >
              <Save className="w-4 h-4 text-accent" />
              <span>Save {meta.label} Settings</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-gray-200">
            <div className="font-bold text-gray-500 uppercase text-[10px]">Categories</div>
            <div className="text-xl font-black text-brand">{categories.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-gray-200">
            <div className="font-bold text-gray-500 uppercase text-[10px]">Lecture videos set</div>
            <div className="text-xl font-black text-brand">{videoCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-gray-200">
            <div className="font-bold text-gray-500 uppercase text-[10px]">Full exam size</div>
            <div className="text-xl font-black text-brand" data-testid="exam-total">{examTotal} Qs</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-gray-200">
            <div className="font-bold text-gray-500 uppercase text-[10px]">Linked courses</div>
            <div className="text-xl font-black text-brand">{linkedCourses.length}</div>
          </div>
        </div>

        {dirty && (
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            <span>You have unsaved changes. Press &quot;Save {meta.label} Settings&quot; to apply them.</span>
          </div>
        )}

        {linkedCourses.length > 0 && (
          <div className="flex items-start gap-2 text-[11px] text-gray-600">
            <BookOpen className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
            <span>
              Used by: {linkedCourses.slice(0, 5).map((c) => c.title).join(' • ')}
              {linkedCourses.length > 5 ? ` • +${linkedCourses.length - 5} more` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {categories.map((def, idx) => {
          const cfg = config[def.key];
          if (!cfg) return null;
          const source = parseVideoSource(cfg.videoUrl);
          const showGroup = def.group && def.group !== lastGroup;
          lastGroup = def.group;
          const quizOver = cfg.quizLimit > def.poolSize;
          const examOver = cfg.examLimit > def.poolSize;

          return (
            <React.Fragment key={def.key}>
              {showGroup && (
                <h4 className="pt-2 text-xs font-black uppercase tracking-wider text-gray-500">{def.group}</h4>
              )}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm" data-testid={`cat-${module}-${def.key}`}>
                <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-brand text-white text-xs font-black flex items-center justify-center">{idx + 1}</span>
                    <h4 className="text-sm font-black text-gray-900">{def.title}</h4>
                  </div>
                  <span className="text-[11px] font-bold text-gray-500 bg-slate-50 border border-gray-200 px-2 py-0.5 rounded">
                    {def.poolSize} questions in bank
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
                  <div className="lg:col-span-7 space-y-3">
                    <div>
                      <label htmlFor={`video-${module}-${def.key}`} className="font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-accent-dark" /> Lecture video link
                      </label>
                      <input
                        id={`video-${module}-${def.key}`}
                        type="text"
                        inputMode="url"
                        placeholder="Paste a YouTube, Vimeo, Google Drive or direct .mp4 link (leave empty for no video)"
                        value={cfg.videoUrl}
                        onChange={(e) => update(def.key, { videoUrl: e.target.value })}
                        className={inputCls}
                      />
                      <div className="mt-1 flex items-center justify-between gap-2 min-h-[18px]">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                            source.kind === 'invalid' ? 'text-red-600' : source.kind === 'none' ? 'text-gray-400' : 'text-emerald-700'
                          }`}
                        >
                          {source.kind === 'invalid' ? <AlertCircle className="w-3 h-3" /> : source.kind !== 'none' ? <CheckCircle2 className="w-3 h-3" /> : null}
                          {VIDEO_KIND_LABEL[source.kind]}
                        </span>
                        {source.kind !== 'none' && source.kind !== 'invalid' && (
                          <a
                            href={cfg.videoUrl.startsWith('/') ? cfg.videoUrl : source.src}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
                          >
                            Test link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor={`vtitle-${module}-${def.key}`} className="font-bold text-gray-700 block mb-1">Lecture title (optional)</label>
                        <input
                          id={`vtitle-${module}-${def.key}`}
                          type="text"
                          placeholder={`${meta.label} Lecture: ${def.title}`}
                          value={cfg.videoTitle}
                          onChange={(e) => update(def.key, { videoTitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor={`vmin-${module}-${def.key}`} className="font-bold text-gray-700 block mb-1">Duration (mins)</label>
                        <input
                          id={`vmin-${module}-${def.key}`}
                          type="number"
                          min={1}
                          max={600}
                          value={cfg.videoMinutes}
                          onChange={(e) => update(def.key, { videoMinutes: Number(e.target.value) })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 grid grid-cols-2 gap-3 content-start">
                    <div>
                      <label htmlFor={`quiz-${module}-${def.key}`} className="font-bold text-gray-700 block mb-1">QuizBank random Qs</label>
                      <input
                        id={`quiz-${module}-${def.key}`}
                        type="number"
                        min={1}
                        max={500}
                        value={cfg.quizLimit}
                        onChange={(e) => update(def.key, { quizLimit: Number(e.target.value) })}
                        className={inputCls}
                      />
                      <p className={`mt-1 text-[10px] ${quizOver ? 'text-amber-700 font-semibold' : 'text-gray-400'}`}>
                        {quizOver ? `Only ${def.poolSize} available, all will be used.` : 'After watching + PDF, in the course.'}
                      </p>
                    </div>
                    <div>
                      <label htmlFor={`exam-${module}-${def.key}`} className="font-bold text-gray-700 block mb-1">Full exam Qs</label>
                      <input
                        id={`exam-${module}-${def.key}`}
                        type="number"
                        min={0}
                        max={500}
                        value={cfg.examLimit}
                        onChange={(e) => update(def.key, { examLimit: Number(e.target.value) })}
                        className={inputCls}
                      />
                      <p className={`mt-1 text-[10px] ${examOver ? 'text-amber-700 font-semibold' : 'text-gray-400'}`}>
                        {examOver ? `Only ${def.poolSize} available, all will be used.` : '0 = leave this category out.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-light text-white text-xs font-bold px-6 py-3 rounded-xl shadow-sm"
        >
          <Save className="w-4 h-4 text-accent" />
          <span>Save {meta.label} Settings</span>
        </button>
      </div>
    </div>
  );
}
