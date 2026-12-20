import { describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { describeFigure, LESSONS, type Figure } from "@/lib/learning/domain";
import { QuestionFigure } from "./QuestionFigure";

// Figuras de las ideas de la clase y de los ejemplos razonados.
const SECTION_FIGURES = LESSONS.flatMap((lesson) =>
  lesson.sections.flatMap((section) =>
    (section.figures ?? []).map((item) => ({ id: `${lesson.id} · ${section.title}`, ...item })),
  ),
);
const EXAMPLE_FIGURES: { id: string; figure: Figure }[] = LESSONS.flatMap((lesson) =>
  lesson.examples.flatMap((example, index) =>
    example.figure ? [{ id: `${lesson.id} ejemplo ${index + 1}`, figure: example.figure }] : [],
  ),
);
const labelsOf = (figure: Figure): unknown[] =>
  Object.values(figure).flatMap((value) => (Array.isArray(value) ? value : [value]));

describe("Figuras de las ideas y de los ejemplos", () => {
  test("cada figura de una idea tiene rótulo propio, descripción y ninguna incógnita", () => {
    expect(SECTION_FIGURES.length).toBeGreaterThan(0);
    for (const { id, figure, caption } of SECTION_FIGURES) {
      expect(caption.length, id).toBeGreaterThan(10);
      expect(describeFigure(figure).length, id).toBeGreaterThan(5);
      // Ilustra un tipo: muestra todos sus datos, sin «?».
      expect(labelsOf(figure), id).not.toContain("?");
    }
    const captions = SECTION_FIGURES.map((item) => `${item.id} ${item.caption}`);
    expect(new Set(captions).size).toBe(captions.length);
  });

  test("clasificar triángulos dibuja un caso de cada tipo por lados y por ángulos", () => {
    const lesson = LESSONS.find((item) => item.id === "clasificacion-figuras")!;
    const [bySides, byAngles] = lesson.sections;
    expect(bySides.figures?.map((item) => item.caption.split(":")[0])).toEqual(["Equilátero", "Isósceles", "Escaleno"]);
    expect(byAngles.figures?.map((item) => item.caption.split(":")[0])).toEqual(["Acutángulo", "Rectángulo", "Obtusángulo"]);
    // Cada párrafo de definición empieza por el tipo, en el mismo orden que las figuras.
    expect(bySides.paragraphs.slice(1).map((p) => p.split(":")[0])).toEqual(["Equilátero", "Isósceles", "Escaleno"]);
    expect(byAngles.paragraphs.slice(1, 4).map((p) => p.split(":")[0])).toEqual(["Acutángulo", "Rectángulo", "Obtusángulo"]);
  });

  test("ángulos dibuja cada relación y cada polígono en el orden del texto", () => {
    const lesson = LESSONS.find((item) => item.id === "angulos")!;
    const [relations, triangle, polygons] = lesson.sections;
    const kinds = ["Complementarios", "Suplementarios", "Opuestos por el vértice"];
    expect(relations.figures?.map((item) => item.caption.split(":")[0])).toEqual(kinds);
    expect(relations.paragraphs.slice(1).map((p) => p.split(":")[0])).toEqual(kinds);
    expect(triangle.figures).toHaveLength(2);
    expect(polygons.figures?.map((item) => item.figure.kind === "regular" && item.figure.sides)).toEqual([4, 5, 6]);
    expect(lesson.examples.every((example) => example.figure)).toBe(true);
  });

  test("las clases de sólidos dibujan cada cuerpo y cada ejemplo", () => {
    const solids = (id: string) => {
      const lesson = LESSONS.find((item) => item.id === id)!;
      expect(lesson.examples.every((example) => example.figure), id).toBe(true);
      return lesson.sections.flatMap((section) => section.figures ?? []).map(({ figure }) => figure.kind === "solid" && figure.shape);
    };
    expect(solids("volumen")).toEqual(expect.arrayContaining(["prism", "cube", "triangular-prism", "cylinder"]));
    expect(solids("area-superficie")).toEqual(expect.arrayContaining(["prism", "triangular-prism", "cylinder"]));
    expect(solids("volumen-conos-esferas")).toEqual(expect.arrayContaining(["pyramid", "prism", "cone", "sphere", "cylinder"]));
    expect(solids("area-esfera")).toEqual(expect.arrayContaining(["sphere", "cylinder"]));
  });

  test("se dibujan sin coordenadas inválidas ni violaciones axe", async () => {
    for (const { id, figure } of [...SECTION_FIGURES, ...EXAMPLE_FIGURES]) {
      const { container, unmount } = render(<QuestionFigure figure={figure} />);
      expect(container.innerHTML, id).not.toMatch(/NaN|undefined|Infinity/);
      expect(await axe(container), id).toHaveNoViolations();
      unmount();
    }
  });
});
