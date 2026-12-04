import type { LearningProgress, Lesson, Stage } from "./core";
import { evidenceKey } from "./core";

export type FichaTabStage = "class" | "examples" | "guided" | "practice" | "check" | "application";

export type FichaTone = "cyan" | "emerald" | "sky" | "amber" | "violet" | "rose";

export interface FichaTabState {
  stage: FichaTabStage;
  number: number;
  label: string;
  shortLabel: string;
  tone: FichaTone;
  done: boolean;
  /** Avance parcial dentro de una etapa de actividades (p. ej. "2/3"). */
  countLabel?: string;
}

export interface FichaProgressSummary {
  tabs: FichaTabState[];
  completedSteps: number;
  totalSteps: number;
  percent: number;
  encouragement: string;
}

function solvedCount(lesson: Lesson, progress: LearningProgress, stage: "guided" | "practice"): number {
  const list = stage === "guided" ? lesson.guided : lesson.practice;
  return list.filter((q) => {
    const ev = progress.responses[evidenceKey(stage, q)];
    return Boolean(ev?.correct || ev?.revealed);
  }).length;
}

function answeredCount(lesson: Lesson, progress: LearningProgress, stage: "check" | "application"): number {
  const list = stage === "check" ? lesson.checks[progress.checkForm] : [lesson.application];
  return list.filter((q) => (progress.responses[evidenceKey(stage, q)]?.attempts ?? 0) > 0).length;
}

/**
 * Calcula el estado de las 6 etapas numeradas de la Ficha Interactiva a partir
 * del progreso real del estudiante (sin añadir campos nuevos en Firestore).
 */
export function fichaProgress(lesson: Lesson, progress: LearningProgress): FichaProgressSummary {
  const guidedTotal = lesson.guided.length;
  const guidedSolved = solvedCount(lesson, progress, "guided");
  const guidedDone =
    guidedSolved >= guidedTotal ||
    Boolean(progress.completedAt || progress.lastCheck || progress.stage === "practice" || progress.stage === "check" || progress.stage === "application" || progress.stage === "summary");

  const practiceTotal = lesson.practice.length;
  const practiceSolved = solvedCount(lesson, progress, "practice");
  const practiceDone =
    practiceSolved >= practiceTotal ||
    Boolean(progress.completedAt || progress.lastCheck || progress.stage === "check" || progress.stage === "application" || progress.stage === "summary");

  const checkTotal = lesson.checks[progress.checkForm].length;
  const checkAnswered = answeredCount(lesson, progress, "check");
  const checkDone = Boolean(progress.checkPassedAt || progress.lastCheck);

  const applicationAnswered = answeredCount(lesson, progress, "application");
  const applicationDone = Boolean(progress.completedAt);

  const tabs: FichaTabState[] = [
    {
      stage: "class",
      number: 1,
      label: "Conceptos y Lab",
      shortLabel: "Conceptos",
      tone: "cyan",
      done: progress.classCompleted,
    },
    {
      stage: "examples",
      number: 2,
      label: "Ejemplos",
      shortLabel: "Ejemplos",
      tone: "emerald",
      done: progress.examplesCompleted,
    },
    {
      stage: "guided",
      number: 3,
      label: "Práctica Guiada",
      shortLabel: "Guiada",
      tone: "sky",
      done: guidedDone,
      countLabel: !guidedDone && guidedSolved > 0 ? `${guidedSolved}/${guidedTotal}` : undefined,
    },
    {
      stage: "practice",
      number: 4,
      label: "¡Ahora Tú Solo!",
      shortLabel: "Tú solo",
      tone: "amber",
      done: practiceDone,
      countLabel: !practiceDone && practiceSolved > 0 ? `${practiceSolved}/${practiceTotal}` : undefined,
    },
    {
      stage: "check",
      number: 5,
      label: "Comprueba",
      shortLabel: "Comprueba",
      tone: "violet",
      done: checkDone,
      countLabel: !checkDone && checkAnswered > 0 ? `${checkAnswered}/${checkTotal}` : undefined,
    },
    {
      stage: "application",
      number: 6,
      label: "Reto Final",
      shortLabel: "Reto Final",
      tone: "rose",
      done: applicationDone,
      countLabel: !applicationDone && applicationAnswered > 0 ? `${applicationAnswered}/1` : undefined,
    },
  ];

  const completedSteps = tabs.filter((tab) => tab.done).length;
  const totalSteps = tabs.length;
  const percent = Math.round((completedSteps / totalSteps) * 100);

  const encouragement =
    completedSteps === 0
      ? "¡Empieza explorando las ideas!"
      : completedSteps <= 2
        ? "¡Buen comienzo! Sigue avanzando."
        : completedSteps <= 4
          ? "¡Vas muy bien! Cada reto suma."
          : completedSteps === 5
            ? "¡A un paso del Reto Final!"
            : "¡Ficha completada!";

  return { tabs, completedSteps, totalSteps, percent, encouragement };
}

/**
 * Etapa visible en la ficha: en una clase recién abierta (`revision === 0` y
 * `stage === "diagnostic"`), mostramos directamente `1. Conceptos y Lab` para
 * que el alumno explore la ficha desde el primer segundo; el diagnóstico queda
 * accesible desde el botón «Calentamiento».
 */
export function visibleFichaStage(progress: LearningProgress, diagnosticRequested: boolean): Stage {
  if (progress.revision === 0 && progress.stage === "diagnostic" && !diagnosticRequested) {
    return "class";
  }
  return progress.stage;
}
