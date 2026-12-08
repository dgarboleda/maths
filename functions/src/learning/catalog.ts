import { COLUMN_LESSONS, FACTOR_LESSONS, RUFFINI_LESSONS } from "./columnLessons";
import { MULTIPLICATION_LESSONS } from "./multiplication";
import { DECIMAL_DIVISION_LESSONS, MULTIPLY_COLUMN_LESSONS } from "./decimalColumnLessons";
import { NUMBER_LESSONS } from "./numbers";
import { FRACTION_LESSONS } from "./fractions";
import { FRACTION_OPERATION_LESSONS } from "./fractionOps";
import { INVERSE_LESSONS } from "./inverse";
import { EXPRESSION_LESSONS } from "./expressions";
import { NOTABLE_PRODUCT_LESSONS } from "./notableProducts";
import { GEOMETRY_LESSONS } from "./geometry";
import { DATA_LESSONS } from "./data";
import { PROPORTIONALITY_LESSONS } from "./proportionality";
import { ALGEBRA_LESSONS } from "./algebra";
import {
  ANGLE_LESSONS,
  DECIMAL_LESSONS,
  NUMBER_EXTRA_LESSONS,
  QUADRATIC_LESSONS,
  SIMILARITY_LESSONS,
} from "./extraTopics";
import {
  COUNTING_LESSONS,
  EXPONENTIAL_LESSONS,
  SPREAD_LESSONS,
  SYSTEM_LESSONS,
  TRANSFORMATION_LESSONS,
  TRIGONOMETRY_LESSONS,
} from "./upperGrades";
import {
  CONDITIONAL_LESSONS,
  COORDINATE_LESSONS,
  INTEREST_LESSONS,
  QUADRATIC_FUNCTION_LESSONS,
  SEQUENCE_LESSONS,
  SOLID_LESSONS,
} from "./advancedTopics";
import { COMPOUND_RULE_LESSONS, MIXED_NUMBER_LESSONS, NUMBER_THEORY_LESSONS, REAL_NUMBER_LESSONS } from "./numberTopics";
import { FACTORING_LESSONS, LOGARITHM_LESSONS } from "./algebraTopics";
import { CIRCUMFERENCE_LESSONS, SHADED_LESSONS } from "./regionsCircles";
import { SPHERE_LESSONS, SUCCESSIVE_LESSONS } from "./successiveSphere";
import { VARIABLE_TYPE_LESSONS } from "./variableTypes";
import { AREA_LESSONS, FIGURE_LESSONS, METRIC_LESSONS, THALES_LESSONS } from "./geometryTopics";
import { STATISTICS_LESSONS } from "./dataTopics";
import type { Lesson } from "./types";

export { LEARNING_UNITS } from "./units";
export const LESSONS: Lesson[] = [
  ...COLUMN_LESSONS,
  ...MULTIPLICATION_LESSONS,
  ...MULTIPLY_COLUMN_LESSONS,
  ...NUMBER_LESSONS,
  ...NUMBER_EXTRA_LESSONS,
  ...NUMBER_THEORY_LESSONS,
  ...FACTOR_LESSONS,
  ...FRACTION_LESSONS,
  ...FRACTION_OPERATION_LESSONS,
  ...MIXED_NUMBER_LESSONS,
  ...DECIMAL_LESSONS,
  ...DECIMAL_DIVISION_LESSONS,
  ...REAL_NUMBER_LESSONS,
  ...PROPORTIONALITY_LESSONS,
  ...INVERSE_LESSONS,
  ...COMPOUND_RULE_LESSONS,
  ...SUCCESSIVE_LESSONS,
  ...INTEREST_LESSONS,
  ...ALGEBRA_LESSONS,
  ...EXPRESSION_LESSONS,
  ...NOTABLE_PRODUCT_LESSONS,
  ...FACTORING_LESSONS,
  ...RUFFINI_LESSONS,
  ...SEQUENCE_LESSONS,
  ...QUADRATIC_LESSONS,
  ...QUADRATIC_FUNCTION_LESSONS,
  ...SYSTEM_LESSONS,
  ...EXPONENTIAL_LESSONS,
  ...LOGARITHM_LESSONS,
  ...METRIC_LESSONS,
  ...ANGLE_LESSONS,
  ...FIGURE_LESSONS,
  ...GEOMETRY_LESSONS,
  ...CIRCUMFERENCE_LESSONS,
  ...AREA_LESSONS,
  ...SHADED_LESSONS,
  ...SPHERE_LESSONS,
  ...SIMILARITY_LESSONS,
  ...THALES_LESSONS,
  ...TRANSFORMATION_LESSONS,
  ...COORDINATE_LESSONS,
  ...SOLID_LESSONS,
  ...TRIGONOMETRY_LESSONS,
  ...STATISTICS_LESSONS,
  ...VARIABLE_TYPE_LESSONS,
  ...DATA_LESSONS,
  ...SPREAD_LESSONS,
  ...COUNTING_LESSONS,
  ...CONDITIONAL_LESSONS,
];
export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}
export function lessonForModule(moduleId: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.legacyModuleIds.includes(moduleId));
}
