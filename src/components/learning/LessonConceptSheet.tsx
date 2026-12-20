"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  FlaskConical,
  Layers,
  Sparkles,
} from "lucide-react";
import { MathText } from "@/components/MathText";
import { getLessonSummary, type Lesson, type SectionFigure } from "@/lib/learning/core";
import { selfExplains } from "@/lib/learning/selfExplanation";
import { primaryButton, secondaryButton } from "./LearningShell";
import { LearningVisual } from "./LearningVisual";
import { OperationExample } from "./Operation";
import { WorkedExample } from "./WorkedExample";
import { hasVisualTutor } from "./tutor/lessons";

// El tutor visual solo se descarga cuando la clase lo incluye y en el navegador.
const VisualTutor = dynamic(
  () => import("./VisualTutor").then((module) => module.VisualTutor),
  { ssr: false, loading: () => <p role="status">Preparando el tutor visual…</p> },
);

// Solo las clases con figuras descargan el dibujo (presupuesto de JS).
const QuestionFigure = dynamic(
  () => import("./QuestionFigure").then((module) => module.QuestionFigure),
  { loading: () => <p role="status">Preparando la figura…</p> },
);

/** Un caso dibujado de cada tipo que define la sección, con su rótulo. */
function SectionFigures({ figures }: { figures: SectionFigure[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3" aria-label="Ejemplos dibujados">
      {figures.map(({ figure, caption }) => (
        <li key={caption}>
          <figure className="space-y-1.5">
            <QuestionFigure figure={figure} />
            <figcaption className="text-pretty text-sm leading-snug text-slate-200">
              <MathText text={caption} />
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

const IDEA_ACCENTS = [
  {
    card: "border-cyan-400/30 bg-gradient-to-b from-cyan-950/35 to-slate-900",
    pill: "border-cyan-300/30 bg-cyan-300/15 text-cyan-200",
    formula: "border-cyan-300/30 bg-slate-950/90 text-cyan-200",
  },
  {
    card: "border-emerald-400/30 bg-gradient-to-b from-emerald-950/35 to-slate-900",
    pill: "border-emerald-300/30 bg-emerald-300/15 text-emerald-200",
    formula: "border-emerald-300/30 bg-slate-950/90 text-emerald-200",
  },
  {
    card: "border-amber-400/30 bg-gradient-to-b from-amber-950/35 to-slate-900",
    pill: "border-amber-300/30 bg-amber-300/15 text-amber-200",
    formula: "border-amber-300/30 bg-slate-950/90 text-amber-200",
  },
  {
    card: "border-violet-400/30 bg-gradient-to-b from-violet-950/35 to-slate-900",
    pill: "border-violet-300/30 bg-violet-300/15 text-violet-200",
    formula: "border-violet-300/30 bg-slate-950/90 text-violet-200",
  },
] as const;

/**
 * Pestaña 1 de la Ficha Interactiva: todas las ideas clave de un vistazo con
 * tarjetas codificadas por color, laboratorio interactivo dedicado, vocabulario
 * y alertas de errores frecuentes («Recuerda»).
 */
export function ConceptAndLabSheet({
  childId,
  lesson,
  disabled,
  onContinueToExamples,
}: {
  childId: string;
  lesson: Lesson;
  disabled: boolean;
  onContinueToExamples: () => void;
}) {
  const prerequisites = lesson.prerequisites
    .map((id) => ({ id, title: getLessonSummary(id)?.title }))
    .filter((item): item is { id: string; title: string } => Boolean(item.title));

  return (
    <div className="space-y-6">
      {/* La voz del tutor arranca al abrir la ficha: su reproductor tiene que
          estar a la vista, no debajo de las ideas clave. */}
      {hasVisualTutor(lesson.id) && <VisualTutor key={lesson.id} lessonId={lesson.id} autoStart />}

      <section aria-labelledby="ficha-ideas" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-300/15 text-cyan-200">
              <Layers size={18} aria-hidden="true" />
            </span>
            <div>
              <h3 id="ficha-ideas" className="font-display text-xl font-bold text-white">
                Las ideas clave del tema
              </h3>
              <p className="text-xs text-slate-400">
                Lee cada tarjeta con calma y fíjate en su regla o fórmula destacada.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">
            {lesson.sections.length} {lesson.sections.length === 1 ? "idea" : "ideas"}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {lesson.sections.map((section, index) => {
            const accent = IDEA_ACCENTS[index % IDEA_ACCENTS.length];
            // Las figuras necesitan el ancho completo para verse en fila.
            const spanFull =
              Boolean(section.figures?.length) ||
              (lesson.sections.length % 2 === 1 && index === lesson.sections.length - 1);
            return (
              <article
                key={section.title}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:p-6 ${accent.card} ${spanFull ? "md:col-span-2" : ""}`}
              >
                <div className="space-y-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${accent.pill}`}
                  >
                    Paso {index + 1}
                  </span>
                  <h4 className="font-display text-lg font-bold leading-snug text-white sm:text-xl">
                    {section.title}
                  </h4>
                  <div className="space-y-2.5">
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="text-pretty text-sm leading-relaxed text-slate-200 sm:text-base"
                      >
                        <MathText text={paragraph} />
                      </p>
                    ))}
                  </div>
                  {section.figures && <SectionFigures figures={section.figures} />}
                </div>
                <p
                  className={`overflow-x-auto rounded-xl border px-4 py-3 text-base font-bold sm:text-lg ${accent.formula}`}
                >
                  <MathText text={section.formula} />
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="ficha-laboratorio"
        className="space-y-4 rounded-3xl border border-indigo-400/30 bg-gradient-to-b from-indigo-950/35 to-slate-900 p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl border border-indigo-300/30 bg-indigo-300/15 text-indigo-200">
            <FlaskConical size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">
              Experimenta en tiempo real
            </p>
            <h3 id="ficha-laboratorio" className="font-display text-xl font-bold text-white">
              Laboratorio interactivo
            </h3>
          </div>
        </div>
        <LearningVisual key={lesson.visual} kind={lesson.visual} />
      </section>

      {(lesson.vocabulary.length > 0 || lesson.commonErrors.length > 0) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {lesson.vocabulary.length > 0 && (
            <section
              aria-labelledby="ficha-vocabulario"
              className="rounded-2xl border border-slate-700 bg-slate-900/90 p-5"
            >
              <div className="flex items-center gap-2">
                <BookMarked size={18} className="text-cyan-200" aria-hidden="true" />
                <h3 id="ficha-vocabulario" className="font-display text-base font-bold text-white">
                  Palabras clave de esta clase
                </h3>
              </div>
              <dl className="mt-4 space-y-3">
                {lesson.vocabulary.map((word) => (
                  <div
                    key={word.term}
                    className="rounded-xl border border-white/5 bg-slate-950/60 px-3.5 py-2.5"
                  >
                    <dt className="text-sm font-bold text-cyan-200">
                      <MathText text={word.term} />
                    </dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-slate-300">
                      <MathText text={word.meaning} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {lesson.commonErrors.length > 0 && (
            <section
              aria-labelledby="ficha-recuerda"
              className="rounded-2xl border border-amber-400/30 bg-amber-950/20 p-5"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} className="text-amber-200" aria-hidden="true" />
                <h3 id="ficha-recuerda" className="font-display text-base font-bold text-amber-100">
                  Recuerda · Ojo con estas trampas
                </h3>
              </div>
              <p className="mt-1.5 text-xs text-amber-200/80">
                Conocer los errores más habituales te ayuda a evitarlos antes de practicar.
              </p>
              <ul className="mt-4 space-y-2.5">
                {lesson.commonErrors.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-amber-300/15 bg-slate-950/60 px-3.5 py-2.5 text-sm leading-relaxed text-amber-50"
                  >
                    <span aria-hidden="true" className="mt-0.5 text-amber-300">•</span>
                    <span><MathText text={item} /></span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {prerequisites.length > 0 && (
        <section
          aria-labelledby="ficha-bases"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm"
        >
          <h3 id="ficha-bases" className="font-bold text-slate-300">
            Si necesitas repasar las bases:
          </h3>
          <ul className="flex flex-wrap gap-2">
            {prerequisites.map((base) => (
              <li key={base.id}>
                <Link
                  href={`/jugar/${childId}/aprende/${base.id}`}
                  className="inline-flex min-h-11 items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 px-3 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-300/20"
                >
                  {base.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300/25 bg-emerald-950/20 p-4 sm:p-5">
        <p className="text-sm text-slate-200">
          ¿Ya probaste el laboratorio? Mira ahora cómo se resuelve paso a paso.
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={onContinueToExamples}
          className={primaryButton}
        >
          Ver cómo se resuelve
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Pestaña 2 de la Ficha Interactiva: ejemplos guiados paso a paso con
 * justificación interactiva (self-explanation) y conclusión destacada.
 */
export function WorkedExamplesSheet({
  lesson,
  disabled,
  onBackToConcepts,
  onContinueToGuided,
}: {
  lesson: Lesson;
  disabled: boolean;
  onBackToConcepts: () => void;
  onContinueToGuided: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-emerald-300/30 bg-emerald-300/15 text-emerald-200">
          <Sparkles size={20} aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">
            Paso a paso detallado
          </p>
          <h3 className="font-display text-xl font-bold text-white">
            Ejemplos guiados ({lesson.examples.length})
          </h3>
        </div>
      </div>

      <div className="space-y-5">
        {lesson.examples.map((example, index) => (
          <article
            key={example.prompt}
            className="space-y-5 rounded-3xl border border-emerald-400/25 bg-gradient-to-b from-slate-900 to-slate-950 p-5 shadow-lg shadow-slate-950/40 sm:p-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-emerald-300/30 bg-emerald-300/15 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-emerald-200">
                Ejemplo {index + 1} de {lesson.examples.length}
              </span>
              {index > 0 && !example.column && (
                <span className="text-xs text-slate-400">
                  Intenta explicar por qué se hace cada paso antes de verlo
                </span>
              )}
            </div>
            <h4 className="font-display text-lg font-bold leading-snug text-white sm:text-xl">
              <MathText text={example.prompt} />
            </h4>
            {example.figure && (
              <figure>
                <QuestionFigure figure={example.figure} />
              </figure>
            )}
            {example.column ? (
              <OperationExample key={index} spec={example.column} />
            ) : (
              <WorkedExample
                key={index}
                example={example}
                explain={selfExplains(lesson, index)}
              />
            )}
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-950/40 p-4 text-sm leading-relaxed text-emerald-100">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <p><MathText text={example.conclusion} /></p>
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-300/25 bg-sky-950/20 p-4 sm:p-5">
        <button
          type="button"
          disabled={disabled}
          onClick={onBackToConcepts}
          className={secondaryButton}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver a Conceptos y Lab
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onContinueToGuided}
          className={primaryButton}
        >
          Ahora, hazlo con ayuda
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
