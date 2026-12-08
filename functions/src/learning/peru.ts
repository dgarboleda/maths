import type { UnitId } from "./types";

/**
 * Correspondencia ORIENTATIVA con el Currículo Nacional de la Educación
 * Básica del Perú (CNEB, MINEDU 2016), área de Matemática, nivel secundaria.
 * Las cuatro competencias son las del CNEB; el grado indica dónde suele
 * trabajarse el contenido según el Programa curricular de Educación
 * Secundaria. Es una propuesta de Maths pendiente de validación docente: no
 * certifica un grado ni sustituye la evaluación de la institución educativa.
 */
export type PeruCompetency = "cantidad" | "regularidad" | "forma" | "datos";

export const PERU_COMPETENCIES: Record<PeruCompetency, string> = {
  cantidad: "Resuelve problemas de cantidad",
  regularidad: "Resuelve problemas de regularidad, equivalencia y cambio",
  forma: "Resuelve problemas de forma, movimiento y localización",
  datos: "Resuelve problemas de gestión de datos e incertidumbre",
};

/** Grado de secundaria (1.° a 5.°). Ciclo VI: 1.° y 2.°; ciclo VII: 3.° a 5.°. */
export type PeruGrade = 1 | 2 | 3 | 4 | 5;

export const PERU_MAP: Record<string, { competency: PeruCompetency; grade: PeruGrade; base?: true }> = {
  // Cálculo escrito de primaria que el programa repasa como base opcional:
  // se ubica en 1.° como referencia, pero no cuenta para el grado alcanzado,
  // no entra en la ubicación ni se recomienda sola (ver `isOptionalLesson`).
  "suma-resta-columnas": { competency: "cantidad", grade: 1, base: true },
  "multiplicacion-grupos": { competency: "cantidad", grade: 1, base: true },
  "multiplicacion-columnas": { competency: "cantidad", grade: 1, base: true },
  "division-larga": { competency: "cantidad", grade: 1, base: true },
  "mcd-mcm": { competency: "cantidad", grade: 1 },
  ruffini: { competency: "regularidad", grade: 3 },
  "enteros-recta": { competency: "cantidad", grade: 1 },
  "enteros-suma-resta": { competency: "cantidad", grade: 1 },
  "enteros-producto-cociente": { competency: "cantidad", grade: 1 },
  "jerarquia-operaciones": { competency: "cantidad", grade: 1 },
  "potencias-raices": { competency: "cantidad", grade: 2 },
  "notacion-cientifica": { competency: "cantidad", grade: 2 },
  "fracciones-unidad": { competency: "cantidad", grade: 1 },
  "fracciones-equivalentes": { competency: "cantidad", grade: 1 },
  "fraccion-decimal-porcentaje": { competency: "cantidad", grade: 1 },
  "fraccion-cantidad": { competency: "cantidad", grade: 1 },
  "fracciones-suma-resta": { competency: "cantidad", grade: 1 },
  "fracciones-producto-cociente": { competency: "cantidad", grade: 1 },
  "operaciones-decimales": { competency: "cantidad", grade: 1 },
  "division-decimales": { competency: "cantidad", grade: 1 },
  razones: { competency: "regularidad", grade: 1 },
  "tasa-unitaria": { competency: "regularidad", grade: 1 },
  proporcionalidad: { competency: "regularidad", grade: 2 },
  "porcentajes-aplicados": { competency: "cantidad", grade: 2 },
  "proporcionalidad-inversa": { competency: "regularidad", grade: 2 },
  "igualdad-incognita": { competency: "regularidad", grade: 1 },
  "ecuaciones-un-paso": { competency: "regularidad", grade: 1 },
  "ecuaciones-dos-pasos": { competency: "regularidad", grade: 1 },
  "modelar-ecuaciones": { competency: "regularidad", grade: 2 },
  "expresiones-algebraicas": { competency: "regularidad", grade: 1 },
  "propiedad-distributiva": { competency: "regularidad", grade: 2 },
  "productos-notables": { competency: "regularidad", grade: 3 },
  "ecuaciones-ambos-lados": { competency: "regularidad", grade: 2 },
  inecuaciones: { competency: "regularidad", grade: 3 },
  "funciones-lineales": { competency: "regularidad", grade: 3 },
  "ecuaciones-cuadraticas": { competency: "regularidad", grade: 4 },
  angulos: { competency: "forma", grade: 1 },
  "perimetro-area": { competency: "forma", grade: 1 },
  circulo: { competency: "forma", grade: 2 },
  volumen: { competency: "forma", grade: 2 },
  pitagoras: { competency: "forma", grade: 3 },
  semejanza: { competency: "forma", grade: 3 },
  "media-mediana-moda": { competency: "datos", grade: 1 },
  "datos-agrupados-intervalos": { competency: "datos", grade: 3 },
  "probabilidad-simple": { competency: "datos", grade: 2 },
  "probabilidad-compuesta": { competency: "datos", grade: 4 },
  "sistemas-ecuaciones": { competency: "regularidad", grade: 3 },
  "funciones-exponenciales": { competency: "regularidad", grade: 5 },
  transformaciones: { competency: "forma", grade: 3 },
  trigonometria: { competency: "forma", grade: 4 },
  "estadistica-dispersion": { competency: "datos", grade: 3 },
  combinatoria: { competency: "datos", grade: 5 },
  "interes-compuesto": { competency: "cantidad", grade: 4 },
  progresiones: { competency: "regularidad", grade: 3 },
  "distancia-punto-medio": { competency: "forma", grade: 4 },
  "funcion-cuadratica": { competency: "regularidad", grade: 4 },
  "volumen-conos-esferas": { competency: "forma", grade: 5 },
  "probabilidad-condicional": { competency: "datos", grade: 5 },
  // Temas añadidos al completar el programa.
  divisibilidad: { competency: "cantidad", grade: 1 },
  "numeros-primos": { competency: "cantidad", grade: 1 },
  "numeros-romanos": { competency: "cantidad", grade: 1, base: true },
  "numeros-mixtos": { competency: "cantidad", grade: 1 },
  "numeros-reales": { competency: "cantidad", grade: 3 },
  radicales: { competency: "cantidad", grade: 3 },
  "regla-tres-compuesta": { competency: "regularidad", grade: 2 },
  factorizacion: { competency: "regularidad", grade: 3 },
  "fracciones-algebraicas": { competency: "regularidad", grade: 4 },
  logaritmos: { competency: "regularidad", grade: 5 },
  "sistema-metrico": { competency: "cantidad", grade: 1 },
  "clasificacion-figuras": { competency: "forma", grade: 1 },
  "rectas-paralelas": { competency: "forma", grade: 1 },
  "areas-poligonos": { competency: "forma", grade: 1 },
  "areas-sombreadas": { competency: "forma", grade: 2 },
  circunferencias: { competency: "forma", grade: 2 },
  "area-esfera": { competency: "forma", grade: 2 },
  "variables-discretas-continuas": { competency: "datos", grade: 2 },
  "porcentajes-sucesivos": { competency: "cantidad", grade: 2 },
  "area-superficie": { competency: "forma", grade: 2 },
  "tales-congruencia": { competency: "forma", grade: 3 },
  "tablas-frecuencia": { competency: "datos", grade: 1 },
  "graficos-estadisticos": { competency: "datos", grade: 1 },
};

/** Clase base opcional: disponible en el mapa, nunca recomendada ni exigida. */
export function isOptionalLesson(id: string): boolean {
  return PERU_MAP[id]?.base === true;
}

export function peruGradeLabel(grade: PeruGrade): string {
  return `${grade}.° de secundaria`;
}

/** Unidad del programa de Maths → competencia principal del CNEB. */
export const UNIT_COMPETENCY: Record<UnitId, PeruCompetency> = {
  numeros: "cantidad",
  fracciones: "cantidad",
  proporcionalidad: "regularidad",
  algebra: "regularidad",
  expresiones: "regularidad",
  geometria: "forma",
  datos: "datos",
};

/**
 * Grado orientativo alcanzado en una competencia: el mayor grado cuyas
 * clases de esa competencia (y las de grados anteriores) están todas
 * dominadas. 0 = todavía ninguno completo.
 */
export function peruLevel(competency: PeruCompetency, mastered: Set<string>): number {
  let level = 0;
  for (let grade = 1; grade <= 5; grade++) {
    const lessons = Object.entries(PERU_MAP).filter(
      ([, m]) => m.competency === competency && m.grade === grade && !m.base,
    );
    if (lessons.length === 0) continue;
    if (lessons.every(([id]) => mastered.has(id))) level = grade;
    else break;
  }
  return level;
}
