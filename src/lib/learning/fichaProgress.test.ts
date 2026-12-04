import { describe, expect, test } from "vitest";
import { getLesson, initialProgress, applyLearningAction } from "./domain";
import { fichaProgress, visibleFichaStage } from "./fichaProgress";

describe("fichaProgress", () => {
  const lesson = getLesson("media-mediana-moda")!;

  test("una clase recién abierta muestra directamente Conceptos y Lab salvo si se pide Calentamiento", () => {
    const fresh = initialProgress(lesson);
    expect(visibleFichaStage(fresh, false)).toBe("class");
    expect(visibleFichaStage(fresh, true)).toBe("diagnostic");

    const started = applyLearningAction(lesson, fresh, { kind: "begin", stage: "examples" }, 1000);
    expect(visibleFichaStage(started, false)).toBe("examples");
  });

  test("cuenta las 6 etapas completadas conforme avanza el estudiante", () => {
    let progress = initialProgress(lesson);
    expect(fichaProgress(lesson, progress).completedSteps).toBe(0);
    expect(fichaProgress(lesson, progress).tabs.map((t) => t.number)).toEqual([1, 2, 3, 4, 5, 6]);

    progress = applyLearningAction(lesson, progress, { kind: "begin", stage: "class" }, 1000);
    for (let i = 0; i < lesson.sections.length; i++) {
      progress = applyLearningAction(lesson, progress, { kind: "next" }, 2000 + i * 100);
    }
    expect(progress.classCompleted).toBe(true);
    expect(fichaProgress(lesson, progress).completedSteps).toBe(1);
    expect(fichaProgress(lesson, progress).tabs[0].done).toBe(true);

    for (let i = 0; i < lesson.examples.length; i++) {
      progress = applyLearningAction(lesson, progress, { kind: "next" }, 5000 + i * 100);
    }
    expect(progress.examplesCompleted).toBe(true);
    expect(fichaProgress(lesson, progress).completedSteps).toBe(2);
    expect(fichaProgress(lesson, progress).tabs[1].done).toBe(true);

    // Al resolver la primera actividad guiada muestra avance parcial "1/3".
    const firstGuided = lesson.guided[0];
    progress = applyLearningAction(
      lesson,
      progress,
      { kind: "answer", questionId: firstGuided.id, response: String(firstGuided.answer) },
      12_000,
    );
    expect(fichaProgress(lesson, progress).tabs[2].countLabel).toBe(`1/${lesson.guided.length}`);
  });
});
