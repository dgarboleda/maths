import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { getLesson, initialProgress } from "@/lib/learning/domain";
import { LessonFichaNav } from "./LessonFichaNav";
import { ConceptAndLabSheet, WorkedExamplesSheet } from "./LessonConceptSheet";

vi.mock("./LearningVisual", () => ({
  LearningVisual: ({ kind }: { kind: string }) => <div data-testid={`visual-${kind}`}>Laboratorio {kind}</div>,
}));
vi.mock("./tutor/lessons", () => ({
  hasVisualTutor: () => false,
}));

describe("Ficha Interactiva — navegación y hojas de concepto/ejemplos", () => {
  const lesson = getLesson("media-mediana-moda")!;

  test("muestra las 6 pestañas numeradas, el progreso y pasa auditoría axe", async () => {
    const onSelectTab = vi.fn();
    const onOpenDiagnostic = vi.fn();
    const user = userEvent.setup();
    const progress = initialProgress(lesson);

    const { container } = render(
      <LessonFichaNav
        childId="ana"
        lesson={lesson}
        progress={progress}
        activeStage="class"
        disabled={false}
        onSelectTab={onSelectTab}
        onOpenDiagnostic={onOpenDiagnostic}
      />,
    );

    expect(screen.getByText("0/6 etapas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Conceptos y Lab/ })).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: /Reto Final/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole("button", { name: /¡Ahora Tú Solo!/ }));
    expect(onSelectTab).toHaveBeenCalledWith("practice");

    await user.click(screen.getByRole("button", { name: /Calentamiento/ }));
    expect(onOpenDiagnostic).toHaveBeenCalledOnce();
  });

  test("ConceptAndLabSheet muestra todas las ideas, laboratorio, vocabulario y errores frecuentes sin violaciones axe", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <main>
        <h1>{lesson.title}</h1>
        <h2>1. Conceptos y Lab</h2>
        <ConceptAndLabSheet
          childId="ana"
          lesson={lesson}
          disabled={false}
          onContinueToExamples={onContinue}
        />
      </main>,
    );

    for (const section of lesson.sections) {
      expect(screen.getByRole("heading", { name: section.title })).toBeInTheDocument();
    }
    expect(screen.getByTestId("visual-data")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Palabras clave/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Recuerda/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole("button", { name: /Ver cómo se resuelve/ }));
    expect(onContinue).toHaveBeenCalledOnce();
  });

  test("WorkedExamplesSheet muestra todos los ejemplos guiados y conclusiones sin violaciones axe", async () => {
    const onBack = vi.fn();
    const onContinue = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <main>
        <h1>{lesson.title}</h1>
        <h2>2. Ejemplos paso a paso</h2>
        <WorkedExamplesSheet
          lesson={lesson}
          disabled={false}
          onBackToConcepts={onBack}
          onContinueToGuided={onContinue}
        />
      </main>,
    );

    expect(screen.getByText(`Ejemplos guiados (${lesson.examples.length})`)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole("button", { name: /Ahora, hazlo con ayuda/ }));
    expect(onContinue).toHaveBeenCalledOnce();
  });
});
