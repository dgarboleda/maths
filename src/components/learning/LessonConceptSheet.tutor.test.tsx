import { expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { getLesson } from "@/lib/learning/domain";
import { ConceptAndLabSheet } from "./LessonConceptSheet";

vi.mock("./LearningVisual", () => ({ LearningVisual: () => <div /> }));
vi.mock("./tutor/lessons", () => ({ hasVisualTutor: () => true }));
vi.mock("./VisualTutor", () => ({ VisualTutor: () => <section data-testid="tutor">Tutor visual</section> }));

// Bug real: la voz del tutor arranca al abrir la ficha, pero su reproductor
// estaba en el laboratorio, debajo de todas las ideas clave; el alumno oía la
// voz sin ver dónde sonaba.
test("el tutor con voz aparece antes de las ideas clave, a la vista al abrir la ficha", async () => {
  render(<ConceptAndLabSheet childId="ana" lesson={getLesson("ecuaciones-un-paso")!} disabled={false} onContinueToExamples={() => {}} />);
  const tutor = await screen.findByTestId("tutor");
  const ideas = screen.getByRole("heading", { name: "Las ideas clave del tema" });
  expect(tutor.compareDocumentPosition(ideas) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
