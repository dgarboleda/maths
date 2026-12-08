import { errorFollowup } from "./errorFollowup";
import { defineLesson } from "./defineLesson";
import { choice as c, example as ex, numeric as n } from "./questions";
import { dec } from "./topicHelpers";
import { fig, type Figure } from "./figures";
import type { Lesson } from "./types";

/** Variables discretas y continuas, y la tabla que corresponde a cada una. */

/** Frecuencias de los valores 0, 1, 2 y 3 por variante (n siempre 20, 25, 40 o 50). */
const FREQS: [number, number, number, number][] = [
  [3, 7, 6, 4],
  [5, 8, 7, 5],
  [6, 12, 14, 8],
  [8, 16, 18, 8],
  [2, 6, 8, 4],
  [6, 6, 9, 4],
];
const CONTEXTS = ["hermanos", "goles por partido", "mascotas", "libros leídos en el mes", "celulares en el hogar", "hijos por familia"];
const table = (ctx: string, f: number[]): Figure => ({ kind: "table", head: [`Número de ${ctx}`, "Frecuencia"], rows: f.map((x, i) => [i, x]) });

export const VARIABLE_TYPE_LESSONS: Lesson[] = [
  defineLesson({
    id: "variables-discretas-continuas",
    unitId: "datos",
    title: "Variables discretas y continuas: elegir la tabla",
    objective:
      "Distinguir variables cualitativas, cuantitativas discretas y cuantitativas continuas, elegir entre una tabla por valores o por intervalos, y calcular con cada una la media y las amplitudes necesarias.",
    purpose:
      "Antes de resumir datos hay que saber de qué clase son: el número de hermanos se cuenta y se resume por valores; la estatura se mide y se resume por intervalos. Elegir mal la tabla oculta la información.",
    prerequisites: ["tablas-frecuencia"],
    legacyModuleIds: [],
    visual: "variable-type",
    vocabulary: [
      { term: "Variable cualitativa", meaning: "Describe una cualidad, como el color o el deporte favorito; sus datos son categorías." },
      { term: "Variable discreta", meaning: "Variable numérica que se cuenta: toma valores separados, casi siempre enteros (hermanos, goles)." },
      { term: "Variable continua", meaning: "Variable numérica que se mide: puede tomar cualquier valor de un intervalo (estatura, peso, tiempo)." },
    ],
    sections: [
      {
        title: "Cualitativa o cuantitativa",
        paragraphs: [
          "Una variable cualitativa describe una cualidad: el color de ojos o el deporte favorito. Sus datos son categorías y no se suman ni se promedian.",
          "Una variable cuantitativa da números con sentido: edad, goles, estatura. Con ellas se puede calcular una media.",
        ],
        formula: "cualitativa → categorías;  cuantitativa → números",
      },
      {
        title: "Discreta: se cuenta. Continua: se mide",
        paragraphs: [
          "Una variable discreta se cuenta y sus valores están separados: un estudiante tiene 2 o 3 hermanos, nunca 2,5. Una variable continua se mide y puede tomar cualquier valor de un intervalo: 1,63 m, 1,634 m o 1,6341 m.",
          "Una prueba práctica: si entre dos valores posibles siempre cabe otro, la variable es continua. Entre 2 y 3 hermanos no cabe ninguno; entre 1,63 m y 1,64 m caben infinitos.",
        ],
        formula: "se cuenta → discreta;  se mide → continua",
      },
      {
        title: "Qué tabla y qué cálculo",
        paragraphs: [
          "Una variable discreta con pocos valores se resume con una fila por valor (xᵢ, fᵢ). La media es la suma de cada valor por su frecuencia, dividida entre el total de datos n, no entre el número de filas.",
          "Una variable continua, o una discreta con muchos valores distintos, se resume en intervalos. Cada intervalo se representa con su marca de clase, el punto medio, y su amplitud es el rango dividido entre la cantidad de intervalos.",
        ],
        formula: "discreta → media = Σ xᵢ · fᵢ ÷ n;  continua → marca de clase = (Lᵢ + Lₛ) ÷ 2",
      },
    ],
    examples: [
      ex(
        "Se mide la estatura, en centímetros, de 30 estudiantes: van de 148,2 a 175,9. ¿Es discreta o continua? ¿Qué tabla conviene?",
        [
          ["Se mide con una cinta", "Una estatura no se cuenta: se obtiene al medir, y eso apunta a una variable continua."],
          ["Entre 150,2 y 150,3 caben más valores", "Si entre dos valores siempre cabe otro, la variable es continua."],
          ["Intervalos, por ejemplo [145 − 150>, [150 − 155>…", "Con valores casi todos distintos, una fila por valor no resume nada; los intervalos sí."],
        ],
        "Es una variable continua y conviene una tabla por intervalos.",
      ),
      ex(
        "Goles por partido de un equipo: 0 goles en 4 partidos, 1 gol en 6, 2 goles en 8 y 3 goles en 2. ¿Cuál es la media?",
        [
          ["4 + 6 + 8 + 2 = 20", "El total de partidos es la suma de las frecuencias, no el número de filas."],
          ["0 × 4 + 1 × 6 + 2 × 8 + 3 × 2 = 28", "Cada valor se multiplica por su frecuencia: esos son los goles totales."],
          ["28 ÷ 20 = 1,4", "Se divide entre los 20 partidos, no entre las 4 filas."],
        ],
        "La media es 1,4 goles por partido, aunque ningún partido tuvo 1,4 goles.",
      ),
    ],
    diagnostic: [
      n("d-1", "Una tabla tiene frecuencias 5, 8 y 7. ¿Cuántos datos hay en total?", 20, ["El total de datos es la suma de las frecuencias.", "5 + 8 + 7 = 20."], ["Suma todas las frecuencias.", "5 + 8 = 13.", "13 + 7 = 20."]),
      n("d-2", "¿Cuánto es 2 × 6 + 3 × 4?", 24, ["Primero se multiplica y después se suma.", "2 × 6 = 12 y 3 × 4 = 12, así que 12 + 12 = 24."], ["Multiplica antes de sumar.", "2 × 6 = 12.", "12 + 12."]),
      c("d-3", "¿Cuál de estos valores puede ser el número de hermanos de un estudiante?", ["2,5", "2", "1,75"], 1, "Los hermanos se cuentan, así que solo valen números enteros."),
    ],
    practiceCorrection: errorFollowup(
      "En una tabla, 3 estudiantes tienen 1 libro, 5 tienen 2 y 2 tienen 3. ¿Cuántos estudiantes hay en total?",
      10,
      "El total de datos es la suma de las frecuencias, no el número de filas ni de valores.",
      "3 + 5 + 2 = 10 estudiantes.",
    ),
    questions(v) {
      const f = FREQS[v];
      const ctx = CONTEXTS[v];
      const total = f.reduce((a, b) => a + b, 0);
      const sum = f.reduce((a, b, i) => a + b * i, 0);
      const mean = sum / total;
      const terms = f.map((x, i) => `${i} × ${x}`).join(" + ");
      const [kind, unit, L, U] = [
        ["estaturas", "cm", 150, 160],
        ["pesos", "kg", 40, 50],
        ["tiempos de una carrera", "s", 30, 35],
        ["pesos de mochilas", "kg", 60, 70],
        ["tiempos de una prueba", "s", 12, 18],
        ["alturas de plantas", "cm", 100, 120],
      ][v] as [string, string, number, number];
      const [low, high, k] = [[142, 178, 6], [40, 64, 6], [12, 36, 8], [55, 100, 5], [72, 100, 4], [30, 80, 5]][v];
      const range = high - low;
      const concept = [
        c(
          "q0",
          `El número de ${["hijos de una familia", "goles de un equipo en un partido", "hermanos de un estudiante"][v % 3]} es una variable…`,
          [
            "Discreta: se cuenta y solo toma valores enteros separados",
            ["Continua: puede tomar cualquier valor", "No se pueden tener 2,5 elementos: entre dos enteros no cabe otro valor posible."],
            ["Cualitativa: describe una cualidad", "Es un número, no una categoría."],
          ],
          0,
          "Se cuenta, así que sus valores están separados y es discreta.",
        ),
        c(
          "q0",
          `¿Por qué ${["la estatura", "el tiempo que tarda un atleta en una carrera", "el peso de una mochila"][v % 3]} es una variable continua?`,
          [
            ["Porque sus valores son números enteros", "Los enteros separados son típicos de las variables discretas."],
            "Porque se mide y puede tomar cualquier valor de un intervalo, como 1,63 o 1,634",
            ["Porque no se puede medir con exactitud", "Se puede medir; lo que importa es que entre dos valores siempre cabe otro."],
          ],
          1,
          "Se obtiene al medir, y entre dos medidas posibles siempre cabe otra.",
        ),
        c(
          "q0",
          `Se mide ${["la estatura", "el peso", "el tiempo en una carrera"][v % 3]} de ${[40, 36, 32][v % 3]} estudiantes y casi todos los valores son distintos. ¿Qué tabla conviene?`,
          [
            ["Una fila por cada valor distinto", "Saldrían casi tantas filas como datos, todas con frecuencia 1: no resume nada."],
            "Una tabla por intervalos",
            ["Una sola fila con el total", "Esa fila no muestra cómo se distribuyen los datos."],
          ],
          1,
          "Con valores casi todos distintos, agrupar en intervalos permite ver dónde se concentran.",
        ),
      ][v % 3];
      return [
        concept,
        fig(n(
          "q1",
          `En una encuesta, el número de ${ctx} de los estudiantes dio esta tabla. ¿Cuántos estudiantes respondieron?`,
          total,
          ["El total de datos es la suma de las frecuencias.", `${f.join(" + ")} = ${total} estudiantes.`],
          ["Cada frecuencia cuenta estudiantes.", "Suma las cuatro frecuencias.", `${f[0]} + ${f[1]} + ${f[2]} + ${f[3]}.`],
          { unit: "estudiantes", errors: [{ value: 4, feedback: "Contaste las filas de la tabla; el total es la suma de las frecuencias." }] },
        ), table(ctx, f)),
        fig(n(
          "q2",
          `Con la tabla del número de ${ctx}, para la media se necesita primero la suma de cada valor por su frecuencia. ¿Cuánto da esa suma?`,
          sum,
          [`Cada valor se multiplica por su frecuencia: ${terms}.`, `La suma es ${sum}.`],
          ["Multiplica cada valor por su frecuencia.", terms + ".", "Suma los productos."],
          { step: true, errors: [{ value: total, feedback: "Esa es la suma de las frecuencias; aquí se piden los valores multiplicados por sus frecuencias." }] },
        ), table(ctx, f)),
        fig(n(
          "q3",
          `¿Cuál es la media del número de ${ctx} en esa tabla?`,
          mean,
          [`Suma de valor por frecuencia → ${terms} = ${sum}. Total de datos → ${f.join(" + ")} = ${total}.`, `Media = ${sum} ÷ ${total} = ${dec(mean)}.`],
          ["Suma cada valor por su frecuencia.", "Divide entre el total de datos.", `Divide ${sum} entre ${total}.`],
          { errors: [{ value: Math.round((sum / 4) * 100) / 100, feedback: "Dividiste entre el número de filas, 4; hay que dividir entre el total de datos." }] },
        ), table(ctx, f)),
        fig(c(
          "q4",
          `Alguien calcula la media del número de ${ctx} dividiendo la suma ${sum} entre el número de filas, 4, y obtiene ${dec(sum / 4)}. ¿Qué error cometió?`,
          [
            ["Ninguno: se divide entre el número de valores distintos", "Cada valor aparece varias veces; hay que dividir entre todos los datos."],
            `Debió dividir entre el total de datos, ${total}: la media es ${sum} ÷ ${total} = ${dec(mean)}`,
            ["Debió multiplicar la suma por 4", "No: la media reparte la suma entre los datos, no la multiplica."],
          ],
          1,
          "La media reparte el total entre todos los datos, que son la suma de las frecuencias.",
        ), table(ctx, f)),
        n(
          "q5",
          `Las ${kind}, en ${unit}, se agrupan en intervalos y uno de ellos es [${L} − ${U}>. ¿Cuál es su marca de clase?`,
          (L + U) / 2,
          [`La marca de clase es el punto medio del intervalo.`, `(${L} + ${U}) ÷ 2 = ${dec((L + U) / 2)} ${unit}.`],
          ["Es el punto medio del intervalo.", "Suma los dos extremos.", "Divide la suma entre 2."],
          { intent: "transfer", unit, errors: [{ value: U - L, feedback: "Esa es la amplitud del intervalo; la marca de clase es su punto medio." }] },
        ),
        n(
          "q6",
          `Se midieron ${["las alturas de unas plantas, en cm", "los pesos de unos paquetes, en kg", "los tiempos de una carrera, en s", "las longitudes de unos listones, en cm", "los tiempos de una prueba, en s", "los pesos de unas frutas, en g"][v]}: el menor valor es ${low} y el mayor, ${high}. Para agruparlos en ${k} intervalos de igual amplitud, ¿cuál debe ser la amplitud?`,
          range / k,
          [`Rango → ${high} − ${low} = ${range}.`, `Amplitud → ${range} ÷ ${k} = ${dec(range / k)}.`],
          ["Primero el rango: mayor menos menor.", `Divide el rango entre ${k}.`, `${range} ÷ ${k}.`],
          { intent: "transfer", errors: [{ value: range, feedback: "Ese es el rango; falta dividirlo entre el número de intervalos." }] },
        ),
      ];
    },
    outcome: "Puedes clasificar una variable como discreta o continua, elegir la tabla adecuada y calcular la media, la marca de clase y la amplitud.",
    commonErrors: [
      "Tratar como discreta una variable que se mide, como la estatura, y hacer una fila por cada valor.",
      "Dividir la media entre el número de filas de la tabla en vez de entre el total de datos.",
      "Confundir la amplitud de un intervalo con su marca de clase.",
      "Pensar que la media de una variable discreta debe ser un valor entero.",
    ],
    application: n(
      "aplicacion",
      "Los tiempos de una carrera, en segundos, van de 11 a 19 y se agrupan en intervalos de 2 segundos de amplitud. ¿Cuántos intervalos hacen falta?",
      4,
      ["El rango es 19 − 11 = 8 segundos.", "Cantidad de intervalos = 8 ÷ 2 = 4."],
      ["Calcula el rango: mayor menos menor.", "Cada intervalo cubre 2 segundos.", "Divide el rango entre la amplitud."],
      { intent: "transfer" },
    ),
  }),
];
