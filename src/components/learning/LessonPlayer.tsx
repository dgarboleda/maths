"use client";

import Link from "next/link";
import { MathText } from "@/components/MathText";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Lightbulb,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  currentEvidence,
  currentQuestion,
  errorFeedback,
  evidenceKey,
  getLessonSummary,
  parseNumber,
  initialProgress,
  learningStatus,
  LESSON_INDEX,
  ADVENTURES,
  missingAdventureLessons,
  questionsFor,
  STAGE_LABELS,
  type LearningAction,
  type LearningProgress,
  type Lesson,
  type Question,
  type ResponseEvidence,
  type Stage,
} from "@/lib/learning/core";
import {
  useLearningAction,
  useLearningData,
} from "@/lib/learning/useLearningData";
import { useLearningClock } from "@/lib/learning/useLearningClock";
import { hasHelpContent, lessonScreenHelp } from "@/lib/learning/screenHelp";
import { relatedFormula } from "@/lib/learning/formulas";
import {
  visibleFichaStage,
  type FichaTabStage,
} from "@/lib/learning/fichaProgress";
import { useLearningHelpOpen } from "./LearningHelp";
import { AnswerResult } from "./AnswerResult";
import { WrongAnswerDetail } from "./WrongAnswerDetail";
import {
  LearningLoading,
  LearningLoadError,
  LearningShell,
  primaryButton,
  SaveNotice,
  secondaryButton,
} from "./LearningShell";
import { LessonFichaNav } from "./LessonFichaNav";
import { ConceptAndLabSheet, WorkedExamplesSheet } from "./LessonConceptSheet";
import { QuestionFigureSlot } from "./QuestionFigureSlot";
import { reinforcementPlan } from "@/lib/learning/reinforcement";
import { OperationDemo, OperationWorkspace, useOperationHelp } from "./Operation";
import { OpenCalculatorButton, useCalculatorTarget } from "./Calculator";
import {
  lessonProblem,
  pickPracticeGame,
  createArcadeSession,
  type LessonExercise,
  type ArcadeSession,
} from "@/lib/minigames/lessonExercise";

const LessonArcade = dynamic(
  () => import("./LessonArcade").then((module) => module.LessonArcade),
  { ssr: false, loading: () => <p role="status">Preparando la partida…</p> },
);

type RequestedStage = "practice" | "review" | null;

const STAGE_THEME: Record<
  Exclude<Stage, "class" | "examples" | "summary">,
  {
    badge: string;
    card: string;
    pill: string;
    stepActive: string;
    cta: string;
    subtitle: string;
  }
> = {
  diagnostic: {
    badge: "Calentamiento rápido",
    card: "border-cyan-400/30 bg-slate-900",
    pill: "border-cyan-300/30 bg-cyan-300/15 text-cyan-200",
    stepActive: "border-cyan-300 bg-cyan-300 text-slate-950",
    cta: primaryButton,
    subtitle: "3 preguntas breves para explorar qué ya recuerdas.",
  },
  guided: {
    badge: "Práctica Guiada · Paso a paso",
    card: "border-sky-400/35 bg-gradient-to-b from-sky-950/25 to-slate-900",
    pill: "border-sky-300/35 bg-sky-300/15 text-sky-200",
    stepActive: "border-sky-300 bg-sky-300 text-slate-950",
    cta: primaryButton,
    subtitle: "Resuelve con pistas visibles y el apoyo paso a paso.",
  },
  practice: {
    badge: "¡Ahora Tú Solo!",
    card: "border-amber-400/35 bg-gradient-to-b from-amber-950/20 to-slate-900",
    pill: "border-amber-300/35 bg-amber-300/15 text-amber-200",
    stepActive: "border-amber-300 bg-amber-300 text-slate-950",
    cta: "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-200 disabled:cursor-wait disabled:opacity-50",
    subtitle: "Practica con menos ayudas; si te atascas, puedes pedir una pista.",
  },
  check: {
    badge: "Comprueba lo que sabes · ⭐ 4 estrellas",
    card: "border-violet-400/35 bg-gradient-to-b from-violet-950/25 to-slate-900",
    pill: "border-violet-300/35 bg-violet-300/15 text-violet-200",
    stepActive: "border-violet-300 bg-violet-300 text-slate-950",
    cta: primaryButton,
    subtitle: "Demuestra tu dominio de forma autónoma. Al terminar revisaremos cada respuesta.",
  },
  application: {
    badge: "Desafío Maestro · Reto Final",
    card: "border-rose-400/40 bg-gradient-to-b from-rose-950/30 to-slate-900",
    pill: "border-rose-300/40 bg-rose-300/15 text-rose-200",
    stepActive: "border-rose-300 bg-rose-300 text-slate-950",
    cta: "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-300 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-rose-200 disabled:cursor-wait disabled:opacity-50",
    subtitle: "Aplica lo aprendido a una situación real para completar la ficha.",
  },
  review: {
    badge: "Repaso diferido · ⭐ 2 estrellas",
    card: "border-emerald-400/35 bg-gradient-to-b from-emerald-950/25 to-slate-900",
    pill: "border-emerald-300/35 bg-emerald-300/15 text-emerald-200",
    stepActive: "border-emerald-300 bg-emerald-300 text-slate-950",
    cta: primaryButton,
    subtitle: "Comprueba qué recuerdas con problemas nuevos después de varios días.",
  },
};

const VISIBLE_STAGE_HEADINGS: Record<Stage, string> = {
  diagnostic: "Calentamiento",
  class: "1. Conceptos y Lab",
  examples: "2. Ejemplos paso a paso",
  guided: "3. Práctica Guiada",
  practice: "4. ¡Ahora Tú Solo!",
  check: "Comprueba",
  application: "6. Reto Final",
  summary: "Tu avance en la ficha",
  review: STAGE_LABELS.review,
};

/** `lesson` llega del servidor: el navegador no carga el catálogo completo. */
export function LessonPlayer({
  childId,
  lessonId,
  lesson,
  requestedStage = null,
}: {
  childId: string;
  lessonId: string;
  lesson: Lesson | undefined;
  requestedStage?: RequestedStage;
}) {
  const data = useLearningData(childId);
  const now = useLearningClock();
  const mutation = useLearningAction(data.parentId, childId);
  const [launched, setLaunched] = useState(false);
  const [diagnosticRequested, setDiagnosticRequested] = useState(false);
  const { session: arcadeSession } = useMemo(() => ({ lessonId, session: createArcadeSession() }), [lessonId]);
  const saved = data.progress[lessonId];
  const confirmed =
    mutation.confirmed?.lessonId === lessonId
      ? (mutation.confirmed.progress as LearningProgress)
      : undefined;
  const progress =
    confirmed && confirmed.revision > (saved?.revision ?? 0)
      ? confirmed
      : (saved ?? (lesson ? initialProgress(lesson) : undefined));
  const visibleStage = progress ? visibleFichaStage(progress, diagnosticRequested) : undefined;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [visibleStage, progress?.index]);
  if (data.loading) return <LearningLoading />;
  if (data.error || !data.child)
    return (
      <LearningLoadError
        message={data.error ?? "No encontramos este perfil."}
      />
    );
  if (!lesson || !progress || !visibleStage)
    return (
      <LearningLoadError message="Esta clase no está disponible. Vuelve a tu biblioteca para elegir otra." />
    );
  const run = (action: LearningAction) =>
    mutation.run(lesson.id, progress.revision, action);
  const showingQuestionStage = !["class", "examples", "summary"].includes(visibleStage);
  const question = showingQuestionStage ? currentQuestion(lesson, progress) : undefined;
  const evidence = showingQuestionStage ? currentEvidence(lesson, progress) : undefined;
  const requestedAvailable =
    requestedStage !== "review" ||
    (progress.reviewDueAt !== null && progress.reviewDueAt <= now);
  const helpIsAssistance = question && ["diagnostic", "check", "review"].includes(visibleStage) &&
    !evidence?.correct && !evidence?.revealed && !(evidence && evidence.attempts > 0) && !evidence?.hintsUsed;
  const help = lessonScreenHelp(
    lesson,
    visibleStage === progress.stage ? progress : { ...progress, stage: visibleStage, index: 0 },
    question,
    { allSections: true },
  );

  async function handleSelectTab(stage: FichaTabStage) {
    if (!lesson || !progress) return;
    setDiagnosticRequested(false);
    setLaunched(true);
    if (stage === "class" && progress.revision === 0 && progress.stage === "diagnostic") {
      heading.current?.focus();
      return;
    }
    if (stage === progress.stage && !requestedStage) {
      heading.current?.focus();
      return;
    }
    await run({ kind: "begin", stage });
  }

  async function handleOpenDiagnostic() {
    if (!progress) return;
    setDiagnosticRequested(true);
    setLaunched(true);
    if (progress.stage !== "diagnostic") {
      await run({ kind: "begin", stage: "diagnostic" });
    } else {
      heading.current?.focus();
    }
  }

  async function handleContinueToExamples() {
    if (!lesson || !progress) return;
    setDiagnosticRequested(false);
    setLaunched(true);
    if (progress.classCompleted) {
      await run({ kind: "begin", stage: "examples" });
      return;
    }
    const actions: LearningAction[] =
      progress.stage === "class"
        ? Array.from({ length: Math.max(1, lesson.sections.length - progress.index) }, () => ({ kind: "next" as const }))
        : [
            { kind: "begin", stage: "class" },
            ...Array.from({ length: lesson.sections.length }, () => ({ kind: "next" as const })),
          ];
    await mutation.runSequence(lesson.id, progress.revision, actions);
  }

  async function handleContinueToGuided() {
    if (!lesson || !progress) return;
    setDiagnosticRequested(false);
    setLaunched(true);
    if (progress.examplesCompleted) {
      await run({ kind: "begin", stage: "guided" });
      return;
    }
    const actions: LearningAction[] =
      progress.stage === "examples"
        ? Array.from({ length: Math.max(1, lesson.examples.length - progress.index) }, () => ({ kind: "next" as const }))
        : [
            { kind: "begin", stage: "examples" },
            ...Array.from({ length: lesson.examples.length }, () => ({ kind: "next" as const })),
          ];
    await mutation.runSequence(lesson.id, progress.revision, actions);
  }

  return (
    <LearningShell
      childId={childId}
      title={lesson.title}
      eyebrow="Ficha interactiva · Una idea que puedes comprender y usar"
      help={requestedStage && !launched ? undefined : help}
      helpDisabled={mutation.blocked}
      onHelpOpen={!(requestedStage && !launched) && hasHelpContent(help) && question && helpIsAssistance
        ? () => run({ kind: "hint", questionId: question.id }) : undefined}
    >
      <div className="space-y-6">
        <LessonFichaNav
          childId={childId}
          lesson={lesson}
          progress={progress}
          activeStage={visibleStage}
          disabled={mutation.blocked}
          onSelectTab={(stage) => void handleSelectTab(stage)}
          onOpenDiagnostic={() => void handleOpenDiagnostic()}
        />

        <div className="min-w-0">
          <SaveNotice
            busy={mutation.busy}
            error={mutation.error}
            retry={mutation.retry}
          />
          {requestedStage && !launched ? (
            <section className="space-y-4 rounded-3xl border border-amber-300/30 bg-slate-900 p-6">
              <h2 className="font-display text-xl font-bold text-white">
                {requestedStage === "practice"
                  ? "Practica esta idea a tu ritmo"
                  : "Recupera lo aprendido"}
              </h2>
              <p className="text-slate-300">
                {requestedStage === "practice"
                  ? "Las pistas y los desarrollos están disponibles. Esta práctica no sustituye la comprobación autónoma."
                  : requestedAvailable
                    ? "Resolverás problemas diferentes después de varios días, para comprobar qué recuerdas."
                    : "El repaso diferido aún no está disponible. Puedes seguir practicando y volver en la fecha indicada."}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  className={primaryButton}
                  disabled={mutation.blocked || !requestedAvailable}
                  onClick={async () => {
                    if (await run({ kind: "begin", stage: requestedStage }))
                      setLaunched(true);
                  }}
                >
                  Comenzar{" "}
                  {requestedStage === "practice" ? "práctica" : "repaso"}
                </button>
                <button
                  type="button"
                  className={secondaryButton}
                  disabled={mutation.blocked}
                  onClick={() => setLaunched(true)}
                >
                  Continuar mi clase
                </button>
              </div>
            </section>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  ref={heading}
                  tabIndex={-1}
                  className="font-display text-xl font-bold text-cyan-200 outline-none sm:text-2xl"
                >
                  {VISIBLE_STAGE_HEADINGS[visibleStage]}
                </h2>
                <span className="rounded-full border border-white/10 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-300">
                  {learningStatus(progress)}
                </span>
              </div>

              {visibleStage === "class" && (
                <ConceptAndLabSheet
                  childId={childId}
                  lesson={lesson}
                  disabled={mutation.blocked}
                  onContinueToExamples={() => void handleContinueToExamples()}
                />
              )}

              {visibleStage === "examples" && (
                <WorkedExamplesSheet
                  lesson={lesson}
                  disabled={mutation.blocked}
                  onBackToConcepts={() => void handleSelectTab("class")}
                  onContinueToGuided={() => void handleContinueToGuided()}
                />
              )}

              {question && (
                <QuestionActivity
                  key={`${lesson.id}:${progress.stage}:${progress.checkForm}:${progress.index}`}
                  lesson={lesson}
                  question={question}
                  progress={progress}
                  evidence={evidence}
                  arcadeSession={arcadeSession}
                  disabled={mutation.blocked}
                  run={run}
                  onReturnToConcepts={() => void handleSelectTab("class")}
                />
              )}

              {visibleStage === "summary" && (
                <LessonSummary
                  childId={childId}
                  lesson={lesson}
                  progress={progress}
                  allProgress={data.progress}
                  mastered={data.placement?.result?.mastered}
                  now={now}
                  run={run}
                  disabled={mutation.blocked}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </LearningShell>
  );
}

export function QuestionActivity({
  lesson,
  question,
  progress,
  evidence,
  arcadeSession,
  disabled,
  run,
  onReturnToConcepts,
}: {
  lesson: Lesson;
  question: Question;
  progress: LearningProgress;
  evidence?: ResponseEvidence;
  arcadeSession?: ArcadeSession;
  disabled: boolean;
  run: (action: LearningAction) => Promise<boolean>;
  onReturnToConcepts?: () => void;
}) {
  const [response, setResponse] = useState(evidence?.response ?? "");
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [formatError, setFormatError] = useState<string | null>(null);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [acknowledgedAttempts, setAcknowledgedAttempts] = useState(0);
  const [timed, setTimed] = useState(false);
  // Cada actividad elige un minijuego al azar y lo conserva hasta terminarla.
  const [game] = useState(pickPracticeGame);
  // Vía accesible: quien no pueda o no quiera jugar responde por escrito.
  const [writing, setWriting] = useState(false);
  const helpOpen = useLearningHelpOpen();
  const column = question.column;
  const columnHelp = useOperationHelp(column);
  const hints = columnHelp?.hints ?? question.hints;
  const solution = columnHelp?.solution ?? question.solution;
  const problem = useMemo(() => lessonProblem(question), [question]);
  const arcade = progress.stage === "practice" && !writing && problem !== null;
  const errorPaused = Boolean(evidence && !evidence.correct && evidence.attempts > acknowledgedAttempts);
  const paused = manuallyPaused || errorPaused || helpOpen;
  const assessment = ["diagnostic", "check", "review"].includes(progress.stage);
  const silentCheck = ["check", "review"].includes(progress.stage);
  const related = !silentCheck && progress.stage !== "diagnostic" ? relatedFormula(lesson.id, question.prompt) : undefined;
  const locked = Boolean(
    evidence?.correct ||
      evidence?.revealed ||
      (assessment && evidence && evidence.attempts > 0),
  );
  const calculatorReady = question.format !== "choice" && !column && !locked && !arcade && !disabled;
  useCalculatorTarget(
    ["tu respuesta"],
    (value) => {
      setResponse(value);
      setFormatError(null);
    },
    calculatorReady,
  );
  const showSolution =
    evidence?.revealed || (!silentCheck && evidence?.correct);
  const choiceRetry: "hint" | "reveal" | null =
    !assessment && question.format === "choice" && evidence && evidence.attempts > 0 && !evidence.correct && !evidence.revealed
      ? evidence.attempts >= 2
        ? "reveal"
        : evidence.hintsUsed < evidence.attempts
          ? "hint"
          : null
      : null;
  const canNext = assessment
    ? Boolean(evidence && evidence.attempts > 0)
    : Boolean(evidence?.correct || evidence?.revealed);

  const stageQuestions = questionsFor(lesson, progress);
  const theme =
    STAGE_THEME[progress.stage as Exclude<Stage, "class" | "examples" | "summary">] ??
    STAGE_THEME.guided;
  const showIncorrectField =
    !silentCheck && Boolean(evidence && !evidence.correct && evidence.attempts > 0);
  const showCorrectField = !silentCheck && Boolean(evidence?.correct);

  const answerForm = (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (disabled || locked || (arcade && paused)) return;
        if (question.format !== "choice" && !question.column && parseNumber(response) === null) {
          setFormatError(
            "Escribe un número o una fracción válida, como 3/4. El denominador debe ser distinto de cero.",
          );
          return;
        }
        setFormatError(null);
        void run({ kind: "answer", questionId: question.id, response });
      }}
      className="space-y-4"
    >
      <fieldset disabled={disabled || locked || (arcade && paused)} className="space-y-4">
        <legend className="mb-4 text-xl font-bold leading-relaxed text-white">
          <MathText text={question.prompt} />
        </legend>
        <QuestionFigureSlot question={question} />
        {question.choices ? (
          <div className="space-y-2.5">
            {question.choices.map((option) => {
              const selected = response === option.id;
              const choiceTone =
                selected && showCorrectField
                  ? "border-emerald-400 bg-emerald-950/45 text-emerald-50"
                  : selected && showIncorrectField
                    ? "border-rose-400 bg-rose-950/35 text-rose-50"
                    : selected
                      ? "border-cyan-300 bg-cyan-950/50 text-white"
                      : "border-slate-700 bg-slate-950/90 text-slate-200 hover:border-slate-500";
              return (
                <label
                  key={option.id}
                  className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${choiceTone}`}
                >
                  <input
                    type="radio"
                    name={`answer-${question.id}`}
                    value={option.id}
                    checked={selected}
                    onChange={() => setResponse(option.id)}
                    className="mt-1 accent-cyan-300"
                  />
                  <span className="text-sm leading-relaxed">
                    <MathText text={option.label} />
                  </span>
                </label>
              );
            })}
          </div>
        ) : column ? (
          <OperationWorkspace
            questionId={question.id}
            spec={column}
            mode={progress.stage === "guided" ? "guided" : progress.stage === "practice" ? "free" : "open"}
            response={response}
            onChange={(value) => {
              setResponse(value);
              setFormatError(null);
            }}
            onComplete={(value) => void run({ kind: "answer", questionId: question.id, response: value })}
            hintLevel={evidence?.hintsUsed ?? 0}
            failedResponse={!assessment && evidence && !evidence.correct && evidence.attempts > 0 ? (evidence.response ?? null) : null}
            disabled={disabled || locked}
          />
        ) : (
          <div>
            <label
              htmlFor={`response-${question.id}`}
              className="mb-2 block text-sm font-semibold text-slate-200"
            >
              Tu respuesta{question.unit ? ` (${question.unit})` : ""}
            </label>
            <input
              id={`response-${question.id}`}
              autoComplete="off"
              value={response}
              onChange={(e) => {
                setResponse(e.target.value);
                setFormatError(null);
              }}
              aria-invalid={formatError !== null || showIncorrectField}
              maxLength={64}
              aria-describedby={`format-${question.id}`}
              className={`min-h-12 w-full rounded-xl border px-4 text-lg font-semibold text-white transition-colors focus:outline-2 focus:outline-cyan-300 ${
                showCorrectField
                  ? "border-emerald-400 bg-emerald-950/30"
                  : showIncorrectField
                    ? "border-rose-400 bg-rose-950/25"
                    : formatError
                      ? "border-amber-400 bg-slate-950"
                      : "border-slate-500 bg-slate-950 focus:border-cyan-300"
              }`}
            />
            <p
              id={`format-${question.id}`}
              className="mt-2 text-xs text-slate-400"
            >
              Acepta números, decimales con coma o punto y fracciones como
              3/4.
            </p>
          </div>
        )}
      </fieldset>
      {formatError && (
        <p role="alert" className="text-sm text-amber-200">
          {formatError}
        </p>
      )}
      {!locked && !(column && progress.stage === "guided") && choiceRetry !== "reveal" && (
        <button
          className={theme.cta}
          disabled={disabled || (arcade && paused) || !response.trim() || choiceRetry === "hint"}
          type="submit"
        >
          {assessment ? "Registrar mi respuesta" : "Comprobar mi respuesta"}
        </button>
      )}
      {!locked && choiceRetry && (
        <p role="status" className="text-sm text-amber-200">
          {choiceRetry === "hint"
            ? "Pide una pista antes de volver a intentarlo."
            : "Ya lo intentaste dos veces: revisa el desarrollo para continuar."}
        </p>
      )}
      {evidence?.rushed && (
        <p role="status" className="rounded-xl bg-violet-950/40 p-3 text-sm text-violet-100">
          ¿Lo pensaste? Respondiste muy rápido. Léelo con calma: una respuesta apresurada no cuenta como hecha sin ayuda.
        </p>
      )}
    </form>
  );
  const resumeArcade = () => {
    if (disabled || locked || helpOpen) return false;
    setManuallyPaused(false);
    setAcknowledgedAttempts(evidence?.attempts ?? 0);
    return true;
  };
  const exercise: LessonExercise | null = problem ? {
    problem,
    solved: Boolean(evidence?.correct),
    disabled: disabled || locked,
    paused,
    timed,
    round: lesson.practice.slice(0, progress.index).filter((item) =>
      item.format !== "choice" && typeof item.answer === "number" && progress.responses[evidenceKey("practice", item)]?.correct,
    ).length,
    rounds: lesson.practice.filter((item) => item.format !== "choice" && typeof item.answer === "number").length,
    failedAttempts: evidence && !evidence.correct ? evidence.attempts : 0,
    session: arcadeSession,
    input: answerForm,
    onResume: helpOpen ? undefined : resumeArcade,
    onResponse: (value) => {
      setResponse(String(value));
      return run({ kind: "answer", questionId: question.id, response: String(value) });
    },
  } : null;

  return (
    <section className={`space-y-5 rounded-3xl border p-5 sm:p-7 ${theme.card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${theme.pill}`}>
              {progress.stage === "application" ? (
                <Trophy size={13} aria-hidden="true" />
              ) : (
                <Sparkles size={13} aria-hidden="true" />
              )}
              {theme.badge}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Actividad {progress.index + 1} de {stageQuestions.length} ·{" "}
              {question.intent === "concept"
                ? "Comprender"
                : question.intent === "transfer"
                  ? "Usar en otra situación"
                  : question.format === "step"
                    ? "Completar un paso"
                    : "Resolver"}
            </span>
          </div>
          <p className="text-xs text-slate-300">{theme.subtitle}</p>
        </div>

        {stageQuestions.length > 1 && (
          <ol aria-label="Avance de actividades en esta etapa" className="flex flex-wrap items-center gap-1.5">
            {stageQuestions.map((item, idx) => {
              const itemEv = progress.responses[evidenceKey(progress.stage, item)];
              const done = assessment
                ? (itemEv?.attempts ?? 0) > 0
                : Boolean(itemEv?.correct || itemEv?.revealed);
              const current = idx === progress.index;
              return (
                <li
                  key={item.id}
                  aria-current={current ? "step" : undefined}
                  className={`grid size-7 place-items-center rounded-full border text-xs font-bold tabular-nums ${
                    current
                      ? theme.stepActive
                      : done
                        ? "border-emerald-400/50 bg-emerald-400/20 text-emerald-200"
                        : "border-white/15 bg-slate-950/60 text-slate-400"
                  }`}
                >
                  {done && !current ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : idx + 1}
                  <span className="sr-only">
                    {current ? " (actual)" : done ? " (completada)" : " (pendiente)"}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {progress.stage === "practice" && problem && writing && (
        <button
          type="button"
          className="min-h-11 text-sm font-bold text-cyan-200 underline"
          disabled={disabled}
          onClick={() => setWriting(false)}
        >
          Volver al juego
        </button>
      )}
      {progress.stage === "diagnostic" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-300/25 bg-cyan-950/35 p-4 text-sm text-cyan-100">
          <p>
            Son tres preguntas rápidas para encontrar tu punto de partida. No
            cuentan como nota; puedes volver a los conceptos cuando quieras.
          </p>
          <button
            type="button"
            className={secondaryButton}
            disabled={disabled}
            onClick={() => {
              if (onReturnToConcepts) onReturnToConcepts();
              else void run({ kind: "begin", stage: "class" });
            }}
          >
            Ir a la clase
          </button>
        </div>
      )}
      {progress.stage === "application" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-300/30 bg-rose-950/35 p-4 text-sm text-rose-100">
          <Compass size={18} className="mt-0.5 shrink-0 text-rose-200" aria-hidden="true" />
          <p>
            Tu decisión en la ciudad: integra todo lo aprendido en la ficha para
            resolver este reto final. Puedes consultar las ayudas si lo necesitas.
          </p>
        </div>
      )}
      {progress.stage === "guided" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-sky-300/30 bg-sky-950/40 p-4 text-sm text-sky-100">
          <Lightbulb size={18} className="mt-0.5 shrink-0 text-sky-200" aria-hidden="true" />
          <p>
            <strong>Guía paso a paso:</strong> <MathText text={hints[0]} />
          </p>
        </div>
      )}
      {arcade && exercise ? (
        <div className="space-y-4">
          {exercise.round !== undefined && exercise.round > 0 && (
            <p className="text-sm text-cyan-100">Aciertos anteriores en esta práctica: {exercise.round}. El reto se adapta a tu avance.</p>
          )}
          {!canNext && game === "cohete" && (
            <label className="flex min-h-11 items-center gap-2 text-sm text-slate-200">
              <input type="checkbox" checked={timed} disabled={disabled}
                onChange={(event) => setTimed(event.target.checked)} />
              Reto con tiempo (opcional)
            </label>
          )}
          {paused && !canNext && (
            <p role="status" className="rounded-xl bg-cyan-950/50 p-4 text-cyan-100">
              {errorPaused
                ? "La partida está en pausa. Revisa la ayuda o pide una pista; después reanuda para intentar el mismo ejercicio."
                : "Partida en pausa. Puedes pensar o consultar las ayudas antes de continuar."}
            </p>
          )}
          <LessonArcade mode={game} exercise={exercise} showPause={!canNext}
            onTogglePause={() => { if (paused) resumeArcade(); else setManuallyPaused(true); }} />
          <button
            type="button"
            className="min-h-11 text-sm font-bold text-cyan-200 underline"
            disabled={disabled}
            onClick={() => {
              setWriting(true);
              setManuallyPaused(false);
            }}
          >
            Prefiero escribir la respuesta
          </button>
        </div>
      ) : (
        <>
          {answerForm}
          {/* Calculadora para hacer cuentas: no se corrige ni cuenta como ayuda. */}
          {question.format !== "choice" && !column && !locked && <OpenCalculatorButton disabled={disabled} />}
        </>
      )}
      <div aria-live="polite" aria-atomic="true">
        {evidence &&
          evidence.attempts > 0 &&
          (silentCheck ? (
            <p className="rounded-2xl border border-violet-300/25 bg-slate-800/90 p-4 text-sm text-slate-200">
              Respuesta registrada. Al terminar podrás revisar el razonamiento y
              las ayudas que necesitaste.
            </p>
          ) : evidence.correct ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-950/50 p-4 text-emerald-100">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <p className="text-sm font-semibold">
                ¡Completado! Tu respuesta es correcta. Revisa por qué funciona.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-2xl border border-rose-400/35 bg-rose-950/35 p-4 text-rose-100">
              <p className="text-sm leading-relaxed"><MathText text={errorFeedback(question, evidence.response ?? "")} /></p>
              {related && (
                <div className="rounded-xl border border-amber-300/30 bg-slate-950/75 p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-200">Fórmula que puede ayudarte · {related.name}</p>
                  <p className="mt-1 text-lg text-amber-50"><MathText text={related.expression} /></p>
                  {related.legend && <p className="mt-1 text-xs text-amber-100/80"><MathText text={related.legend} /></p>}
                </div>
              )}
              {evidence.attempts >= 2 && (
                <p className="text-xs text-rose-200/90">
                  Puedes revisar los conceptos arriba o ver el desarrollo paso a paso.
                </p>
              )}
            </div>
          ))}
        {Boolean(evidence?.hintsUsed) && (
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-cyan-300/30 bg-cyan-950/40 p-4 text-sm text-cyan-100">
            <Lightbulb className="mt-0.5 shrink-0 text-cyan-200" size={18} aria-hidden="true" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-cyan-200">
                Pista {evidence?.hintsUsed} de 3
              </p>
              <p className="mt-1 leading-relaxed"><MathText text={hints[(evidence?.hintsUsed ?? 1) - 1]} /></p>
            </div>
          </div>
        )}
      </div>
      {showSolution && (
        <div className="rounded-2xl border border-emerald-400/30 bg-slate-950/90 p-5">
          <h3 className="font-display font-bold text-emerald-200">El razonamiento paso a paso</h3>
          {column && (
            <div className="mt-3">
              <OperationDemo spec={column} initialStep={Infinity} />
            </div>
          )}
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-200">
            {solution.map((step) => (
              <li key={step}><MathText text={step} /></li>
            ))}
          </ol>
        </div>
      )}
      {!locked && (
        <div className="flex flex-wrap gap-2">
          <button
            className={secondaryButton}
            disabled={disabled || (evidence?.hintsUsed ?? 0) >= 3}
            type="button"
            onClick={() => void run({ kind: "hint", questionId: question.id })}
          >
            <Lightbulb size={16} aria-hidden="true" />
            {evidence?.hintsUsed
              ? `Otra pista (${evidence.hintsUsed}/3)`
              : "Pedir una pista"}
          </button>
          {!assessment && (
            <button
              type="button"
              className={secondaryButton}
              disabled={disabled}
              onClick={() =>
                void run({ kind: "reveal", questionId: question.id })
              }
            >
              <BookOpen size={16} aria-hidden="true" />
              Ver el desarrollo
            </button>
          )}
        </div>
      )}
      {canNext && (
        <button
          disabled={disabled}
          className={theme.cta}
          onClick={() => void run({ kind: "next" })}
        >
          {progress.index + 1 < stageQuestions.length
            ? "Siguiente actividad"
            : progress.stage === "check"
              ? "Ver mi comprobación y aplicar"
              : "Continuar"}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
      <div className="border-t border-white/10 pt-4">
        <button
          type="button"
          disabled={disabled}
          aria-expanded={explanationOpen}
          className="min-h-11 text-sm font-bold text-cyan-200 underline underline-offset-4"
          onClick={async () => {
            if (
              !explanationOpen &&
              assessment &&
              !locked &&
              !evidence?.hintsUsed &&
              !(await run({ kind: "hint", questionId: question.id }))
            )
              return;
            setExplanationOpen((open) => !open);
          }}
        >
          Consultar la explicación sin salir
        </button>
        {explanationOpen && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {lesson.sections.map((section) => (
              <div
                key={section.title}
                className="rounded-xl border border-white/10 bg-slate-950/80 p-3.5 text-sm leading-relaxed text-slate-300"
              >
                <p className="font-bold text-white">{section.title}</p>
                <p className="mt-1"><MathText text={section.paragraphs[0]} /></p>
                <p className="mt-2 font-semibold text-cyan-200">
                  <MathText text={section.formula} />
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function LessonSummary({
  childId,
  lesson,
  progress,
  allProgress,
  mastered,
  now,
  run,
  disabled,
}: {
  childId: string;
  lesson: Lesson;
  progress: LearningProgress;
  allProgress: Record<string, LearningProgress>;
  mastered?: string[];
  now: number;
  run: (action: LearningAction) => Promise<boolean>;
  disabled: boolean;
}) {
  const next = LESSON_INDEX[LESSON_INDEX.findIndex((item) => item.id === lesson.id) + 1];
  const adventures = ADVENTURES.filter((item) => item.lessonIds.at(-1) === lesson.id);
  const result =
    progress.lastReview &&
    progress.lastReview.at >= (progress.lastCheck?.at ?? 0)
      ? progress.lastReview
      : progress.lastCheck;
  const questions =
    progress.lastReview && result === progress.lastReview
      ? lesson.review
      : lesson.checks[progress.checkForm];
  const stage = result === progress.lastReview ? "review" : "check";
  const plan = reinforcementPlan({
    stage,
    questions,
    responses: progress.responses,
    result,
    prerequisites: lesson.prerequisites.flatMap((id) => {
      const base = getLessonSummary(id);
      return base ? [{ id, title: base.title }] : [];
    }),
    progress: allProgress,
    mastered,
  });
  return (
    <section className="space-y-5 rounded-3xl border border-emerald-400/35 bg-gradient-to-b from-emerald-950/25 to-slate-900 p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-300/15 px-3 py-1 text-xs font-bold text-emerald-200">
          <Trophy size={14} aria-hidden="true" />
          {learningStatus(progress)}
        </span>
      </div>
      <h3 className="font-display text-2xl font-bold text-white">
        Una idea más para transformar la ciudad
      </h3>
      <p className="leading-relaxed text-slate-200">{lesson.outcome}</p>
      {result && (
        <div className="rounded-2xl border border-slate-700 bg-slate-950/85 p-4">
          <p className="font-bold text-white">
            {result.correct} de {result.total} respuestas autónomas en{" "}
            {stage === "review" ? "el repaso" : "la última comprobación"}
          </p>
          <p className="mt-2 text-sm text-slate-300">
            {result.passed
              ? "También resolviste una tarea conceptual y una aplicación en otra situación."
              : "Sigue practicando con las explicaciones. Las respuestas con pistas y las correcciones muestran aprendizaje con apoyo."}
          </p>
        </div>
      )}
      {plan.length > 0 && (
        <section aria-labelledby="plan-refuerzo" className="rounded-2xl border border-amber-300/30 bg-amber-950/20 p-4">
          <h4 id="plan-refuerzo" className="font-bold text-amber-100">Tu plan de refuerzo</h4>
          <p className="mt-1 text-sm text-slate-300">
            Sale de tus respuestas en {stage === "review" ? "el repaso" : "la comprobación"}. Sigue los pasos en orden y vuelve a comprobar.
          </p>
          <ol className="mt-3 space-y-3">
            {plan.map((step, index) => (
              <li key={step.id + (step.lessonId ?? "")} className="rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm">
                <p className="font-bold text-white">{index + 1}. {step.title}</p>
                <p className="mt-1 leading-relaxed text-slate-300">{step.detail}</p>
                {step.stage && (
                  <button
                    type="button"
                    className={`${secondaryButton} mt-3`}
                    disabled={disabled}
                    onClick={() => void run({ kind: "begin", stage: step.stage! })}
                  >
                    {step.stage === "class" ? "Releer la explicación" : step.stage === "examples" ? "Explicar los ejemplos" : "Ir a la práctica"}
                  </button>
                )}
                {step.lessonId && (
                  <Link className={`${secondaryButton} mt-3`} href={`/jugar/${childId}/aprende/${step.lessonId}`}>
                    Abrir esa clase
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      {progress.reviewDueAt && (
        <p className="text-sm text-slate-300">
          Próximo repaso:{" "}
          {new Date(progress.reviewDueAt).toLocaleDateString("es", {
            day: "numeric",
            month: "long",
          })}
          . Servirá para comprobar qué recuerdas con preguntas diferentes.
        </p>
      )}
      {result && (
        <details className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-bold">
            Revisar mis respuestas y sus desarrollos
          </summary>
          <ol className="mt-4 space-y-4">
            {questions.map((q) => {
              const e = progress.responses[`${stage}:${q.id}`];
              return (
                <li
                  key={q.id}
                  className="border-t border-slate-700 pt-3 text-sm"
                >
                  <p className="font-bold"><MathText text={q.prompt} /></p>
                  <AnswerResult evidence={e} />
                  <WrongAnswerDetail question={q} evidence={e} />
                  <p className="mt-2 leading-relaxed text-slate-200">
                    <MathText text={q.explanation} />
                  </p>
                </li>
              );
            })}
          </ol>
        </details>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          className={secondaryButton}
          disabled={disabled}
          onClick={() =>
            void run({
              kind: "begin",
              stage: progress.needsSupport ? "guided" : "practice",
            })
          }
        >
          Seguir practicando
        </button>
        <button
          className={secondaryButton}
          disabled={disabled}
          onClick={() => void run({ kind: "begin", stage: "check" })}
        >
          Otra comprobación
        </button>
        {progress.reviewDueAt !== null && progress.reviewDueAt <= now && (
          <button
            className={primaryButton}
            disabled={disabled}
            onClick={() => void run({ kind: "begin", stage: "review" })}
          >
            Comprobar qué recuerdo
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-3 border-t border-slate-700 pt-5">
        {adventures.map((adventure) => (
          <Link
            className={primaryButton}
            key={adventure.id}
            href={`/jugar/${childId}/aventura/${adventure.id}`}
          >
            {missingAdventureLessons(adventure, { ...allProgress, [lesson.id]: progress }).length ? "Ver requisitos de" : "Jugar"} {adventure.title}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ))}
        {next && (
          <Link
            className={primaryButton}
            href={`/jugar/${childId}/aprende/${next.id}`}
          >
            Ir a la siguiente clase: {next.title}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
        <Link className={secondaryButton} href={`/jugar/${childId}`}>
          Volver a mi espacio
        </Link>
      </div>
    </section>
  );
}
