"use client";

import Link from "next/link";
import { BookOpen, Check, Flame, Sparkles, Trophy } from "lucide-react";
import {
  learningStatus,
  LESSON_STARS_MAX,
  lessonStarsEarned,
  STAR_REWARDS,
  type LearningProgress,
  type Lesson,
  type Stage,
} from "@/lib/learning/core";
import {
  fichaProgress,
  type FichaTabStage,
  type FichaTone,
} from "@/lib/learning/fichaProgress";

const ACTIVE_TAB_CLASSES: Record<FichaTone, string> = {
  cyan: "border-cyan-300 bg-cyan-300 text-slate-950 shadow-md shadow-cyan-950/40",
  emerald: "border-emerald-300 bg-emerald-300 text-slate-950 shadow-md shadow-emerald-950/40",
  sky: "border-sky-300 bg-sky-300 text-slate-950 shadow-md shadow-sky-950/40",
  amber: "border-amber-300 bg-amber-300 text-slate-950 shadow-md shadow-amber-950/40",
  violet: "border-violet-300 bg-violet-300 text-slate-950 shadow-md shadow-violet-950/40",
  rose: "border-rose-300 bg-rose-300 text-slate-950 shadow-md shadow-rose-950/40",
};

const IDLE_TAB_CLASSES: Record<FichaTone, string> = {
  cyan: "border-slate-700/90 bg-slate-900/90 text-slate-200 hover:border-cyan-300/50 hover:text-cyan-100",
  emerald: "border-slate-700/90 bg-slate-900/90 text-slate-200 hover:border-emerald-300/50 hover:text-emerald-100",
  sky: "border-slate-700/90 bg-slate-900/90 text-slate-200 hover:border-sky-300/50 hover:text-sky-100",
  amber: "border-slate-700/90 bg-slate-900/90 text-slate-200 hover:border-amber-300/50 hover:text-amber-100",
  violet: "border-slate-700/90 bg-slate-900/90 text-slate-200 hover:border-violet-300/50 hover:text-violet-100",
  rose: "border-rose-400/40 bg-rose-950/35 text-rose-100 hover:border-rose-300/70 hover:bg-rose-950/55",
};

/**
 * Cabecera de la Ficha Interactiva (objetivo, estrellas y marcador de progreso
 * en vivo) + barra fija horizontal con las 6 etapas numeradas y código de color.
 */
export function LessonFichaNav({
  childId,
  lesson,
  progress,
  activeStage,
  disabled,
  onSelectTab,
  onOpenDiagnostic,
}: {
  childId: string;
  lesson: Lesson;
  progress: LearningProgress;
  activeStage: Stage;
  disabled: boolean;
  onSelectTab: (stage: FichaTabStage) => void;
  onOpenDiagnostic: () => void;
}) {
  const summary = fichaProgress(lesson, progress);
  const stars = lessonStarsEarned(progress);
  const inDiagnostic = activeStage === "diagnostic";

  return (
    <div className="space-y-4">
      <section
        aria-label="Resumen de la ficha"
        className="rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/jugar/${childId}/aprende`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm font-semibold text-cyan-200 transition-colors hover:border-cyan-300/40 hover:bg-cyan-300/10"
            >
              <BookOpen size={16} aria-hidden="true" />
              Todas las clases
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">
              <Sparkles size={13} aria-hidden="true" />
              Ficha interactiva
            </span>
          </div>
          <button
            type="button"
            disabled={disabled}
            aria-current={inDiagnostic ? "step" : undefined}
            onClick={onOpenDiagnostic}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors disabled:opacity-50 ${
              inDiagnostic
                ? "border-cyan-300 bg-cyan-300 text-slate-950"
                : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/40 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <Flame size={14} aria-hidden="true" />
            Calentamiento (3)
          </button>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center">
          <div className="min-w-0 space-y-2">
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              <strong className="text-white">Al terminar podrás:</strong>{" "}
              {lesson.objective.charAt(0).toLowerCase() + lesson.objective.slice(1)}
            </p>
            <p className="text-sm leading-relaxed text-cyan-100/90">
              {lesson.purpose}
            </p>
            <p className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-200">
              <span aria-hidden="true">⭐</span>
              {`${stars} de ${LESSON_STARS_MAX} estrellas · ${STAR_REWARDS.lesson} al terminarla, ${STAR_REWARDS.lessonCheck} al comprobar sin ayuda y ${STAR_REWARDS.lessonRetained} al repasar`}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-300/25 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                <Trophy size={14} aria-hidden="true" />
                Progreso de la ficha
              </span>
              <span className="rounded-full bg-amber-300/15 px-2.5 py-0.5 text-xs font-bold tabular-nums text-amber-200">
                {summary.completedSteps}/{summary.totalSteps} etapas
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-300 transition-all duration-300"
                style={{ width: `${summary.percent}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-200">{summary.encouragement}</span>
              <span className="shrink-0 text-slate-400">{learningStatus(progress)}</span>
            </div>
          </div>
        </div>
      </section>

      <nav
        aria-label="Etapas de la ficha"
        className="sticky top-0 z-30 -mx-1 rounded-2xl border border-white/10 bg-slate-950/92 px-2 py-2 shadow-lg shadow-slate-950/60 backdrop-blur-md"
      >
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {summary.tabs.map((tab) => {
            const active = activeStage === tab.stage;
            return (
              <button
                key={tab.stage}
                type="button"
                disabled={disabled}
                aria-current={active ? "step" : undefined}
                onClick={() => onSelectTab(tab.stage)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition-colors disabled:cursor-wait disabled:opacity-50 ${
                  active ? ACTIVE_TAB_CLASSES[tab.tone] : IDLE_TAB_CLASSES[tab.tone]
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-5 place-items-center rounded-full text-xs font-bold ${
                    active
                      ? "bg-slate-950/20 text-slate-950"
                      : tab.done
                        ? "bg-emerald-400/20 text-emerald-200"
                        : "bg-white/10 text-slate-300"
                  }`}
                >
                  {tab.done && !active ? <Check size={13} strokeWidth={3} /> : tab.number}
                </span>
                <span>{tab.label}</span>
                {tab.countLabel && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      active ? "bg-slate-950/20 text-slate-950" : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {tab.countLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
