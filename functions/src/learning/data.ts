import { errorFollowup } from "./errorFollowup";
import { defineLesson } from "./defineLesson";
import { choice as c, example as ex, numeric as n } from "./questions";
import type { Lesson } from "./types";
import { fig } from "./figures";

const fmt = (x: number) => x.toLocaleString("es", { maximumFractionDigits: 3 });
const list = (xs: number[]) => xs.join(", ");
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
function median(xs: number[]) {
  const s = sorted(xs);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const DATA_LESSONS: Lesson[] = [
  defineLesson({
    id: "media-mediana-moda",
    unitId: "datos",
    title: "Media, mediana y moda",
    objective:
      "Calcular e interpretar la media, la mediana, la moda y el rango, y elegir la medida adecuada cuando hay valores extremos.",
    purpose:
      "Para informar del consumo típico de la ciudad hay que resumir muchos datos en un número que los represente bien.",
    prerequisites: ["jerarquia-operaciones"],
    legacyModuleIds: ["medicion-d5", "medicion-d6", "medicion-d7", "medicion-d8"],
    visual: "data",
    vocabulary: [
      { term: "Media", meaning: "Suma de los datos dividida entre la cantidad de datos." },
      { term: "Mediana", meaning: "Valor central de los datos ordenados." },
      { term: "Moda", meaning: "Valor que más se repite." },
      { term: "Rango", meaning: "Diferencia entre el mayor y el menor valor: mide la dispersión." },
    ],
    sections: [
      {
        title: "La media reparte por igual",
        paragraphs: [
          "Si cinco casas consumen 4, 6, 5, 3 y 7 unidades, la media es (4 + 6 + 5 + 3 + 7) ÷ 5 = 5: es lo que consumiría cada una si repartieran el total por igual.",
          "La media se ve muy afectada por un valor extremo: con 4, 6, 5, 3 y 32, la media sube a 10, aunque casi todas consumen poco.",
        ],
        formula: "media = suma ÷ cantidad",
      },
      {
        title: "La mediana está en el centro",
        paragraphs: [
          "Para la mediana, ordena los datos y toma el central: 3, 4, 5, 6, 32 → 5. Un valor extremo apenas la mueve.",
          "Si la cantidad de datos es par, la mediana es la media de los dos centrales: 3, 4, 6, 9 → (4 + 6) ÷ 2 = 5.",
        ],
        formula: "3, 4, [5], 6, 32 → mediana 5",
      },
      {
        title: "Moda y rango",
        paragraphs: [
          "La moda es el valor más frecuente; sirve también para datos no numéricos, como el color más elegido.",
          "El rango (mayor − menor) indica cuánto varían los datos: dos grupos con la misma media pueden tener rangos muy distintos.",
        ],
        formula: "rango = mayor − menor",
      },
    ],
    examples: [
      ex("Consumos: 8, 5, 9, 5, 13. Calcula media, mediana y moda.", [
        ["8 + 5 + 9 + 5 + 13 = 40; 40 ÷ 5 = 8", "La media reparte el total por igual entre los 5 datos."],
        ["Ordenados: 5, 5, 8, 9, 13 → 8", "Mediana: con 5 datos ordenados, el central es el tercero."],
        ["Moda: 5", "Es el único valor que aparece dos veces."],
      ], "Media 8, mediana 8 y moda 5. Además, el rango es 13 − 5 = 8."),
      ex("Las notas de un grupo son 6, 7, 7, 8 y la de un quinto estudiante falta. La media es 7. ¿Cuál es la nota que falta?", [
        ["5 × 7 = 35", "La media por la cantidad da la suma total."],
        ["6 + 7 + 7 + 8 = 28", "Suma de las notas conocidas."],
        ["35 − 28 = 7", "La que falta completa el total."],
      ], "La nota que falta es 7."),
    ],
    diagnostic: [
      n("d-1", "¿Cuánto es (6 + 8 + 10) ÷ 3?", 8, ["El paréntesis va primero: 6 + 8 + 10 = 24.", "24 ÷ 3 = 8: es la media de los tres números."], ["Suma primero.", "24 ÷ 3.", "8."]),
      c("d-2", "Ordena de menor a mayor: 9, 2, 5. ¿Cuál queda en el centro?", ["2", "5", "9"], 1, "2, 5, 9: el central es 5."),
      n("d-3", "¿Cuánto es 15 − 4?", 11, ["Restar 4 a 15: de 15 a 11 se retroceden 4.", "15 − 4 = 11. Comprobación: 11 + 4 = 15."], ["Cuenta hacia atrás.", "15 − 4.", "11."]),
    ],
    practiceCorrection: errorFollowup("Calcula la mediana de 9, 3, 7 y 5.", 6, "Primero ordenamos los datos: 3, 5, 7 y 9.", "Hay cuatro valores, así que promediamos los dos centrales: (5 + 7) ÷ 2 = 6."),
    questions(v) {
      const data = [[4, 7, 5, 9, 5], [12, 8, 10, 15, 10], [3, 6, 6, 2, 8], [20, 14, 17, 14, 25], [9, 11, 7, 13, 10], [5, 9, 9, 4, 13]][v],
        even = [[10, 3, 8, 5], [12, 7, 9, 16], [9, 2, 4, 7], [15, 11, 21, 13], [6, 10, 3, 9], [14, 8, 5, 11]][v],
        outlier = [[3, 4, 5, 4, 34], [10, 12, 11, 9, 58], [6, 7, 5, 6, 46], [2, 3, 2, 4, 39], [8, 9, 7, 8, 48], [5, 6, 6, 7, 51]][v],
        [count, mean, known] = [[5, 8, [6, 9, 7, 12]], [4, 12, [10, 15, 14]], [6, 5, [4, 6, 3, 7, 8]], [5, 15, [12, 18, 14, 20]], [4, 9, [8, 12, 10]], [5, 6, [5, 8, 4, 9]]][v] as [number, number, number[]];
      const missing = count * mean - sum(known);
      return [
        [
          fig(c(
              "q0",
              `Los consumos ${list(outlier)} tienen un valor muy alto. ¿Qué medida describe mejor el consumo típico?`,
              [
                ["La media", `El ${outlier[4]} eleva la media a ${fmt(sum(outlier) / 5)}, por encima de casi todos los datos.`],
                "La mediana",
                ["El rango", "El rango mide la dispersión, no el valor típico."],
              ],
              1,
              "La mediana resiste los valores extremos.",
            ), { kind: "dots", data: outlier, label: "consumos" }),
          c(
              "q0",
              "¿Qué significa que la media de consumo sea 8?",
              [
                ["Que todas las casas consumen 8", "Puede que ninguna consuma exactamente 8."],
                ["Que 8 es el valor más repetido", "Esa es la moda."],
                "Que si se repartiera el total por igual, cada casa consumiría 8",
              ],
              2,
              "La media es el reparto equitativo del total.",
            ),
          c(
            "q0",
            "Las notas 10, 12 y 14 tienen media 12. Si se añade una nota de 20, ¿qué ocurre con la media?",
            [
              "Sube a 14: el nuevo dato está por encima de la media",
              ["No cambia: la media es el dato central", "Eso describe la mediana; la media usa todos los valores."],
              ["Baja, porque ahora hay más datos", "Más datos no bajan la media si el nuevo está por encima de ella."],
            ],
            0,
            "(10 + 12 + 14 + 20) ÷ 4 = 56 ÷ 4 = 14.",
          ),
        ][v % 3],
        fig(n(
          "q1",
          `Calcula la media de ${list(data)}.`,
          sum(data) / data.length,
          [`La media reparte el total por igual entre todos los datos.`, `Suma: ${data.join(" + ")} = ${sum(data)}.`, `Hay ${data.length} datos: ${sum(data)} ÷ ${data.length} = ${fmt(sum(data) / data.length)}.`],
          ["Suma todos los datos.", `Divide entre la cantidad, ${data.length}.`, `${sum(data)} ÷ ${data.length}.`],
          { errors: [{ value: median(data), feedback: "Esa es la mediana. La media divide la suma entre la cantidad." }].filter((e) => e.value !== sum(data) / data.length) },
        ), { kind: "dots", data }),
        fig(n(
          "q2",
          `Completa: ordenados, los datos ${list(even)} son ${list(sorted(even))}; la mediana es (${sorted(even)[1]} + ${sorted(even)[2]}) ÷ 2 = __.`,
          median(even),
          [`Con 4 datos ordenados no hay un único valor central: hay dos, el 2.° y el 3.°.`, `La mediana es su media: ${sorted(even)[1]} + ${sorted(even)[2]} = ${sorted(even)[1] + sorted(even)[2]}.`, `${sorted(even)[1] + sorted(even)[2]} ÷ 2 = ${fmt(median(even))}.`],
          ["Con cantidad par, se toman los dos centrales.", "Súmalos.", "Divide entre 2."],
          { step: true, errors: [{ value: (even[1] + even[2]) / 2, feedback: "Usaste los centrales sin ordenar los datos." }].filter((e) => e.value !== median(even)) },
        ), { kind: "dots", data: even }),
        fig(n(
          "q3",
          `¿Cuál es el rango de ${list(data)}?`,
          Math.max(...data) - Math.min(...data),
          [`El rango mide la dispersión total: mayor menos menor.`, `Mayor: ${Math.max(...data)}; menor: ${Math.min(...data)}.`, `Rango: ${Math.max(...data)} − ${Math.min(...data)} = ${Math.max(...data) - Math.min(...data)}.`],
          ["Busca el mayor y el menor.", "Réstalos.", `${Math.max(...data)} − ${Math.min(...data)}.`],
          { errors: [{ value: data[data.length - 1] - data[0], feedback: "Restaste el último y el primero sin buscar el mayor y el menor." }].filter((e) => e.value !== Math.max(...data) - Math.min(...data)) },
        ), { kind: "dots", data }),
        fig(c(
          "q4",
          `Alguien dice que la mediana de ${list(even)} es (${even[1]} + ${even[2]}) ÷ 2. ¿Qué falla?`,
          [
            ["Nada", "Los datos deben ordenarse antes de buscar el centro."],
            `Hay que ordenar primero: ${list(sorted(even))}, y la mediana es ${fmt(median(even))}`,
            ["Con cantidad par no hay mediana", "Sí la hay: es la media de los dos centrales."],
          ],
          1,
          "La mediana es el centro de los datos ordenados.",
        ), { kind: "dots", data: even }),
        fig(n(
          "q5",
          `Los consumos de ${outlier.length} casas son ${list(outlier)}. ¿Cuál es la mediana?`,
          median(outlier),
          [`Ordenados: ${list(sorted(outlier))}.`, `Central: ${median(outlier)}.`],
          ["Ordena los datos.", "Busca el valor central.", "El valor extremo no lo mueve."],
          {
            intent: "transfer",
            errors: [{ value: sum(outlier) / outlier.length, feedback: "Esa es la media, que el valor extremo eleva mucho." }],
          },
        ), { kind: "dots", data: outlier, label: "consumos" }),
        n(
          "q6",
          `${count} sensores tienen una media de ${mean} unidades. Se conocen ${count - 1} lecturas: ${list(known)}. ¿Cuánto marca el sensor que falta?`,
          missing,
          [`Total: ${count} × ${mean} = ${count * mean}.`, `Conocidas: ${sum(known)}.`, `Falta: ${count * mean} − ${sum(known)} = ${missing}.`],
          ["La media por la cantidad da la suma total.", `${count} × ${mean}.`, "Resta la suma de las lecturas conocidas."],
          {
            intent: "transfer",
            errors: [{ value: mean, feedback: "El dato que falta no tiene por qué ser igual a la media: completa la suma total." }].filter((e) => e.value !== missing),
          },
        ),
      ];
    },
    application: fig(n(
      "app",
      "Dos barrios tienen consumos semanales: A = 10, 11, 9, 10, 10 y B = 2, 18, 10, 4, 16. Ambos tienen media 10. ¿Cuál es la diferencia entre sus rangos?",
      14,
      ["Rango A: 11 − 9 = 2.", "Rango B: 18 − 2 = 16.", "Diferencia: 16 − 2 = 14. B es mucho más irregular."],
      ["Calcula el rango de cada barrio.", "Mayor menos menor en cada uno.", "Resta los dos rangos."],
      {
        intent: "transfer",
        errors: [
          { value: 0, feedback: "Las medias coinciden, pero los rangos no." },
          { value: 16, feedback: "Ese es el rango de B. Se pide la diferencia entre ambos rangos." },
        ],
      },
    ), { kind: "table", caption: "Consumo semanal", head: ["Barrio", "Consumos"], rows: [["A", "10, 11, 9, 10, 10"], ["B", "2, 18, 10, 4, 16"]], rowHeads: true }),
    outcome: "Puedes resumir los consumos de la ciudad eligiendo la medida que mejor los representa.",
    commonErrors: [
      "Buscar la mediana sin ordenar los datos.",
      "Usar la media cuando un valor extremo la distorsiona.",
      "Confundir la moda con la media.",
    ],
  }),
  defineLesson({
    id: "datos-agrupados-intervalos",
    unitId: "datos",
    title: "Datos agrupados e intervalos",
    objective:
      "Agrupar datos en intervalos (rango, cantidad y amplitud), completar tablas con marca de clase y frecuencias acumuladas, y calcular la media, mediana y moda exactas.",
    purpose:
      "Cuando hay muchos datos distintos (como notas, estaturas o tiempos de todo un torneo), agruparlos en intervalos permite ver dónde se concentran y calcular sus medidas de tendencia central con precisión.",
    prerequisites: ["tablas-frecuencia", "media-mediana-moda", "variables-discretas-continuas"],
    legacyModuleIds: [],
    visual: "grouped-data",
    vocabulary: [
      { term: "Rango (R)", meaning: "Diferencia entre el dato mayor y el dato menor: R = mayor − menor." },
      { term: "Amplitud (A)", meaning: "Ancho de cada intervalo: A = R ÷ k (donde k ≈ √n es la cantidad de intervalos)." },
      { term: "Marca de clase (xᵢ)", meaning: "Punto medio de un intervalo: xᵢ = (Lᵢ + Lₛ) ÷ 2. Representa a los datos de ese cajón." },
      { term: "Frecuencia acumulada (Fᵢ)", meaning: "Suma de frecuencias hasta ese intervalo; sirve para ubicar la mediana en n ÷ 2." },
      { term: "Intervalo modal", meaning: "Intervalo con la mayor frecuencia absoluta fᵢ (la barra más alta del histograma)." },
    ],
    sections: [
      {
        title: "Construir intervalos desde cero",
        paragraphs: [
          "Para agrupar muchos datos en cajones ordenados seguimos tres pasos: primero hallamos el Rango (R = mayor − menor), luego la cantidad de intervalos con la raíz cuadrada del total de datos (k ≈ √n) y por último la Amplitud (A = R ÷ k).",
          "Sumamos la amplitud A desde el dato menor para armar cada intervalo [Lᵢ − Lₛ>. Cada intervalo incluye su límite izquierdo y llega hasta antes del derecho, salvo el último, que siempre se cierra con corchete ] para atrapar al dato mayor.",
        ],
        formula: "R = mayor − menor;  k ≈ √n;  A = R ÷ k",
      },
      {
        title: "Marca de clase (xᵢ) y media agrupada",
        paragraphs: [
          "Como dentro de un intervalo no vemos cada dato por separado, elegimos su punto medio como representante: la marca de clase xᵢ = (Lᵢ + Lₛ) ÷ 2.",
          "Para estimar la media agrupada multiplicamos cada marca de clase por su frecuencia (xᵢ · fᵢ), sumamos toda la columna y dividimos entre el total de datos n (nunca entre la cantidad de filas).",
        ],
        formula: "xᵢ = (Lᵢ + Lₛ) ÷ 2;  x̄ = (Σ xᵢ · fᵢ) ÷ n",
      },
      {
        title: "Mediana (Me) y moda (Mo) exactas en intervalos",
        paragraphs: [
          "La mediana cae en el primer intervalo donde la frecuencia acumulada Fᵢ alcanza o supera n ÷ 2. Desde su límite inferior Lᵢ avanzamos proporcionalmente usando F_ant (la acumulada del intervalo anterior) y su frecuencia fᵢ.",
          "La moda cae en el intervalo con mayor frecuencia fᵢ. Comparamos cuánto supera a su vecino anterior (d₁ = fᵢ − f_ant) y al siguiente (d₂ = fᵢ − f_post) para ubicar el pico exacto dentro del intervalo.",
        ],
        formula: "Me = Lᵢ + ((n ÷ 2 − F_ant) ÷ fᵢ) × A;  Mo = Lᵢ + (d₁ ÷ (d₁ + d₂)) × A",
      },
    ],
    examples: [
      ex("Agrupa las notas de 16 alumnos que van de 04 a 20 en intervalos de igual amplitud.", [
        ["R = 20 − 4 = 16", "El rango mide la distancia entre la nota mayor y la nota menor."],
        ["k = √16 = 4 intervalos", "La raíz cuadrada de n = 16 indica cuántos cajones armar."],
        ["A = 16 ÷ 4 = 4 → [4 − 8>, [8 − 12>, [12 − 16>, [16 − 20]", "Sumamos A = 4 desde 4 y cerramos el último intervalo con ] para incluir el 20."],
      ], "Quedan 4 intervalos de amplitud 4: [4 − 8>, [8 − 12>, [12 − 16> y [16 − 20]."),
      ex("En una encuesta sobre minutos jugando videojuegos: [0 − 10> (f₁ = 4), [10 − 20> (f₂ = 10) y [20 − 30] (f₃ = 6). Calcula la media agrupada.", [
        ["x₁ = 5, x₂ = 15, x₃ = 25", "Cada marca de clase es el punto medio entre los extremos de su intervalo."],
        ["5 × 4 + 15 × 10 + 25 × 6 = 20 + 150 + 150 = 320", "Multiplicamos cada marca xᵢ por su frecuencia fᵢ y sumamos los productos."],
        ["n = 4 + 10 + 6 = 20 → x̄ = 320 ÷ 20 = 16", "Dividimos la suma total entre los 20 encuestados."],
      ], "La media agrupada es 16 minutos diarios."),
      ex("En una tabla de 24 notas con amplitud A = 3 ([8 − 11> f=4; [11 − 14> f=10; [14 − 17> f=6; [17 − 20] f=4), calcula Me y Mo exactas.", [
        ["F = 4, 14, 20, 24 y n ÷ 2 = 12 → intervalo [11 − 14>", "Es el primer intervalo donde Fᵢ alcanza 12; su acumulada anterior es F_ant = 4."],
        ["Me = 11 + ((12 − 4) ÷ 10) × 3 = 11 + 2,4 = 13,4", "Aplicamos la fórmula de la mediana desde el límite inferior Lᵢ = 11."],
        ["d₁ = 10 − 4 = 6; d₂ = 10 − 6 = 4 → Mo = 11 + (6 ÷ 10) × 3 = 12,8", "El intervalo modal también es [11 − 14>, con fᵢ = 10."],
      ], "La mediana exacta es 13,4 y la moda exacta es 12,8."),
    ],
    diagnostic: [
      n("d-1", "¿Cuál es el punto medio entre 10 y 20?", 15, ["Sumamos los extremos: 10 + 20 = 30.", "Dividimos entre 2 → 30 ÷ 2 = 15."], ["Suma los dos números.", "Divide entre 2.", "30 ÷ 2 = 15."]),
      n("d-2", "Si hay n = 16 datos, ¿cuánto vale √16?", 4, ["Buscamos un número que multiplicado por sí mismo dé 16.", "4 × 4 = 16, así que √16 = 4."], ["¿Qué número al cuadrado es 16?", "Prueba 4 × 4.", "√16 = 4."]),
      c("d-3", "En la tabla con frecuencias 4, 7 y 5, ¿cuál es la frecuencia acumulada hasta la segunda fila?", ["7", "11", "16"], 1, "La acumulada suma desde la primera fila: 4 + 7 = 11."),
    ],
    practiceCorrection: errorFollowup(
      "En una tabla con amplitud A = 4 y 20 datos, el intervalo mediano es [12 − 16> con frecuencia fᵢ = 8 y acumulada anterior F_ant = 6. Calcula la mediana exacta Me.",
      14,
      "Primero halla n ÷ 2 = 20 ÷ 2 = 10 y réstale F_ant = 6: obtienes 4.",
      "Divide 4 ÷ 8 = 0,5, multiplica por A = 4 para obtener 2 y súmalo a Lᵢ = 12: Me = 14.",
    ),
    questions(v) {
      const [cA, cB] = [[10, 20], [4, 8], [12, 18], [20, 30], [6, 14], [14, 26]][v] as [number, number];
      const cMid = (cA + cB) / 2;

      const [rCtx, rN, rMin, rMax] = [
        ["las edades de 9 niños en el parque", 9, 4, 16],
        ["los pesos (kg) de 25 mascotas en la veterinaria", 25, 2, 22],
        ["las notas de 16 estudiantes", 16, 6, 26],
        ["los minutos de lectura de 16 alumnos", 16, 10, 34],
        ["los puntos de 25 jugadores en una liga", 25, 5, 35],
        ["las alturas de 9 plantas en centímetros", 9, 30, 54],
      ][v] as [string, number, number, number];
      const rRange = rMax - rMin;
      const rK = Math.round(Math.sqrt(rN));
      const rAmp = rRange / rK;

      const [sLi, sLs, sFi, sLabel] = [
        [6, 8, 5, "edades en un taller de arte"],
        [10, 20, 8, "minutos de ejercicio diario"],
        [8, 12, 6, "libros leídos en el año"],
        [12, 16, 7, "notas de laboratorio"],
        [20, 30, 4, "minutos de viaje al colegio"],
        [4, 10, 9, "horas de práctica semanal"],
      ][v] as [number, number, number, string];
      const sXi = (sLi + sLs) / 2;
      const sProd = sXi * sFi;

      const [mStart, mA, mF, mTitle] = [
        [4, 2, [2, 5, 3], "Edades en el taller de arte"],
        [0, 10, [4, 10, 6], "Minutos diarios de videojuegos"],
        [140, 10, [2, 5, 3], "Estaturas del equipo de básquet (cm)"],
        [0, 4, [3, 5, 2], "Horas de estudio en la semana"],
        [10, 10, [5, 8, 7], "Minutos de lectura diaria"],
        [2, 4, [4, 4, 2], "Distancia recorrida (km)"],
      ][v] as [number, number, [number, number, number], string];
      const mXi = [mStart + mA / 2, mStart + 1.5 * mA, mStart + 2.5 * mA];
      const mN = mF[0] + mF[1] + mF[2];
      const mSum = mXi[0] * mF[0] + mXi[1] * mF[1] + mXi[2] * mF[2];
      const mMean = mSum / mN;
      const mRows = [
        [`[${mStart} − ${mStart + mA}>`, mF[0]],
        [`[${mStart + mA} − ${mStart + 2 * mA}>`, mF[1]],
        [`[${mStart + 2 * mA} − ${mStart + 3 * mA}]`, mF[2]],
      ];

      const eF = [
        [4, 7, 9],
        [5, 8, 11],
        [3, 6, 7],
        [6, 10, 14],
        [4, 8, 10],
        [5, 9, 12],
      ][v] as [number, number, number];
      const eN = eF[0] + eF[1] + eF[2];

      const [meStart, meA, meF] = [
        [8, 3, [6, 10, 6, 2]],
        [0, 10, [6, 10, 4]],
        [10, 5, [4, 10, 6]],
        [20, 8, [5, 8, 7]],
        [12, 4, [7, 8, 5]],
        [5, 10, [8, 10, 6]],
      ][v] as [number, number, number[]];
      const meN = sum(meF);
      const meHalf = meN / 2;
      const meLi = meStart + meA;
      const meFant = meF[0];
      const meFi = meF[1];
      const meVal = Math.round((meLi + ((meHalf - meFant) / meFi) * meA) * 100) / 100;
      const meRows = meF.map((f, idx) => [
        `[${meStart + idx * meA} − ${meStart + (idx + 1) * meA}${idx === meF.length - 1 ? "]" : ">"}`,
        f,
      ]);

      const [moStart, moA, moF, moIdx] = [
        [10, 10, [5, 11, 7], 1],
        [8, 3, [4, 10, 12, 4], 2],
        [0, 8, [3, 9, 7], 1],
        [15, 5, [4, 10, 6], 1],
        [6, 6, [5, 9, 7], 1],
        [20, 10, [6, 13, 10], 1],
      ][v] as [number, number, number[], number];
      const moLi = moStart + moIdx * moA;
      const moD1 = moF[moIdx] - moF[moIdx - 1];
      const moD2 = moF[moIdx] - moF[moIdx + 1];
      const moVal = Math.round((moLi + (moD1 / (moD1 + moD2)) * moA) * 100) / 100;
      const moRows = moF.map((f, idx) => [
        `[${moStart + idx * moA} − ${moStart + (idx + 1) * moA}${idx === moF.length - 1 ? "]" : ">"}`,
        f,
      ]);

      return [
        c(
          "q0",
          `En una tabla de intervalos, la fila [${cA} − ${cB}> tiene marca de clase xᵢ = ${cMid}. ¿Qué representa ese número?`,
          [
            "El punto medio del intervalo, usado para representar a los datos de ese cajón al calcular la media",
            ["La cantidad de datos que caen dentro del intervalo", "La cantidad de datos es la frecuencia absoluta fᵢ, no la marca de clase xᵢ."],
            ["La amplitud o ancho del intervalo", `La amplitud es la resta ${cB} − ${cA} = ${cB - cA}; la marca de clase es el promedio (${cA} + ${cB}) ÷ 2 = ${cMid}.`],
            ["El dato más grande que entra en ese intervalo", `En [${cA} − ${cB}> ni siquiera entra ${cB}; la marca de clase está justo en la mitad.`],
          ],
          0,
          `La marca de clase xᵢ = (${cA} + ${cB}) ÷ 2 = ${cMid} es el punto medio del intervalo [${cA} − ${cB}>.`,
        ),
        n(
          "q1",
          `Para agrupar ${rCtx}, el dato menor es ${rMin} y el mayor es ${rMax}. Usando k = √${rN}, ¿cuál debe ser la amplitud A de cada intervalo?`,
          rAmp,
          [
            `Rango: R = ${rMax} − ${rMin} = ${rRange}.`,
            `Cantidad de intervalos: k = √${rN} = ${rK}.`,
            `Amplitud: A = R ÷ k = ${rRange} ÷ ${rK} = ${rAmp}.`,
          ],
          ["Calcula primero el rango R = mayor − menor.", `Halla k = √${rN} = ${rK}.`, `Divide ${rRange} ÷ ${rK}.`],
          {
            errors: [
              { value: rRange, feedback: `Calculaste el rango R = ${rRange}; falta dividirlo entre k = ${rK} para obtener la amplitud A.` },
              { value: rK, feedback: `${rK} es la cantidad de intervalos k = √${rN}; la amplitud es R ÷ k.` },
            ],
          },
        ),
        fig(
          n(
            "q2",
            `Completa la fila del intervalo [${sLi} − ${sLs}> (${sLabel}) con frecuencia fᵢ = ${sFi}. ¿Cuánto vale xᵢ · fᵢ?`,
            sProd,
            [
              `Marca de clase: xᵢ = (${sLi} + ${sLs}) ÷ 2 = ${sXi}.`,
              `Producto: xᵢ · fᵢ = ${sXi} × ${sFi} = ${sProd}.`,
            ],
            [`Halla primero la marca de clase xᵢ = (${sLi} + ${sLs}) ÷ 2.`, `xᵢ = ${sXi}. Multiplica por fᵢ = ${sFi}.`, `${sXi} × ${sFi} = ${sProd}.`],
            {
              step: true,
              errors: [
                { value: sXi, feedback: `${sXi} es la marca de clase xᵢ; falta multiplicarla por la frecuencia fᵢ = ${sFi}.` },
                { value: (sLi + sLs) * sFi, feedback: "Multiplicaste la suma de extremos por fᵢ sin dividir primero entre 2 para hallar xᵢ." },
              ],
            },
          ),
          { kind: "table", caption: `Fila de ${sLabel}`, head: ["Intervalo", "fᵢ", "xᵢ · fᵢ"], rows: [[`[${sLi} − ${sLs}>`, sFi, "?"]] },
        ),
        fig(
          n(
            "q3",
            `Calcula la media agrupada (x̄) de la tabla «${mTitle}».`,
            mMean,
            [
              `Marcas de clase: x₁ = ${mXi[0]}, x₂ = ${mXi[1]}, x₃ = ${mXi[2]}.`,
              `Suma Σ xᵢ · fᵢ = ${mXi[0]} × ${mF[0]} + ${mXi[1]} × ${mF[1]} + ${mXi[2]} × ${mF[2]} = ${mSum}.`,
              `Total n = ${mF[0]} + ${mF[1]} + ${mF[2]} = ${mN} → x̄ = ${mSum} ÷ ${mN} = ${fmt(mMean)}.`,
            ],
            ["Calcula la marca de clase xᵢ de cada intervalo.", "Multiplica cada xᵢ por su fᵢ y suma los tres resultados.", `Divide la suma (${mSum}) entre el total n = ${mN}.`],
            {
              errors: [
                { value: Math.round((mSum / 3) * 100) / 100, feedback: `Dividiste entre las 3 filas en vez del total de datos n = ${mN}.` },
                { value: (mXi[0] + mXi[1] + mXi[2]) / 3, feedback: "Promediaste las marcas de clase sin ponderar por la frecuencia fᵢ de cada intervalo." },
              ],
            },
          ),
          { kind: "table", caption: mTitle, head: ["Intervalo", "fᵢ"], rows: mRows },
        ),
        c(
          "q4",
          `En una tabla de ${eN} datos con frecuencias ${eF[0]}, ${eF[1]} y ${eF[2]}, un estudiante eligió el tercer intervalo para la mediana porque tiene la mayor frecuencia (${eF[2]}). ¿Cuál es el error?`,
          [
            `La mediana cae en el primer intervalo cuya acumulada Fᵢ alcanza n ÷ 2 = ${eN / 2}, que es el segundo (F₂ = ${eF[0] + eF[1]})`,
            ["No hay error: el intervalo con mayor frecuencia siempre contiene la mediana", "El intervalo con mayor frecuencia es el intervalo modal, no necesariamente el mediano."],
            ["Debería haber elegido el primer intervalo porque es el que empieza con los datos más pequeños", `En el primer intervalo solo hay F₁ = ${eF[0]} datos, menos de la mitad (${eN / 2}).`],
          ],
          0,
          `Las frecuencias acumuladas son F₁ = ${eF[0]}, F₂ = ${eF[0] + eF[1]} y F₃ = ${eN}. Como n ÷ 2 = ${eN / 2} ya se alcanza en F₂, el intervalo mediano es el segundo.`,
        ),
        fig(
          n(
            "q5",
            `Con la tabla de ${meN} datos (amplitud A = ${meA}), calcula la mediana exacta (Me).`,
            meVal,
            [
              `n ÷ 2 = ${meN} ÷ 2 = ${meHalf}. Como F₁ = ${meFant} y F₂ = ${meFant + meFi}, el intervalo mediano es [${meLi} − ${meLi + meA}>.`,
              `Me = ${meLi} + ((${meHalf} − ${meFant}) ÷ ${meFi}) × ${meA}.`,
              `Me = ${meLi} + (${meHalf - meFant} ÷ ${meFi}) × ${meA} = ${fmt(meVal)}.`,
            ],
            [`Calcula n ÷ 2 = ${meHalf} y busca el primer intervalo con Fᵢ ≥ ${meHalf}.`, `Usa Lᵢ = ${meLi}, F_ant = ${meFant}, fᵢ = ${meFi} y A = ${meA}.`, `Me = ${meLi} + ((${meHalf} − ${meFant}) ÷ ${meFi}) × ${meA}.`],
            {
              intent: "transfer",
              errors: [
                { value: meLi + meA / 2, feedback: "Usaste la marca de clase en vez de interpolar con la fórmula exacta de la mediana." },
              ].filter((e) => Math.abs(e.value - meVal) > 1e-6),
            },
          ),
          { kind: "table", caption: `Tabla de ${meN} datos`, head: ["Intervalo", "fᵢ"], rows: meRows },
        ),
        fig(
          n(
            "q6",
            `Con la tabla de amplitud A = ${moA}, calcula la moda exacta (Mo).`,
            moVal,
            [
              `El intervalo modal es [${moLi} − ${moLi + moA}> porque tiene la mayor frecuencia (${moF[moIdx]}).`,
              `d₁ = ${moF[moIdx]} − ${moF[moIdx - 1]} = ${moD1} y d₂ = ${moF[moIdx]} − ${moF[moIdx + 1]} = ${moD2}.`,
              `Mo = ${moLi} + (${moD1} ÷ (${moD1} + ${moD2})) × ${moA} = ${fmt(moVal)}.`,
            ],
            ["Identifica el intervalo con la frecuencia fᵢ más alta.", `Calcula d₁ = fᵢ − f_ant = ${moD1} y d₂ = fᵢ − f_post = ${moD2}.`, `Aplica Mo = ${moLi} + (${moD1} ÷ ${moD1 + moD2}) × ${moA}.`],
            {
              intent: "transfer",
              errors: [
                { value: moLi + moA / 2, feedback: "Usaste la marca de clase en vez de aplicar d₁ y d₂ en la fórmula de la moda exacta." },
                { value: Math.round((moLi + (moD2 / (moD1 + moD2)) * moA) * 100) / 100, feedback: "Invertiste d₁ y d₂ en el numerador: arriba va d₁ = fᵢ − f_ant." },
              ].filter((e) => Math.abs(e.value - moVal) > 1e-6),
            },
          ),
          { kind: "table", caption: "Distribución por intervalos", head: ["Intervalo", "fᵢ"], rows: moRows },
        ),
      ];
    },
    application: fig(
      n(
        "app",
        "En un torneo de baloncesto se agruparon los puntos de 16 jugadores en cuatro intervalos de amplitud A = 5. Calcula la mediana exacta (Me) de puntos del torneo.",
        19,
        [
          "Total de jugadores n = 4 + 5 + 4 + 3 = 16, así que n ÷ 2 = 8.",
          "Las acumuladas son F₁ = 4, F₂ = 9, F₃ = 13 y F₄ = 16: la mediana cae en [15 − 20> con F_ant = 4 y fᵢ = 5.",
          "Me = 15 + ((8 − 4) ÷ 5) × 5 = 15 + 4 = 19 puntos.",
        ],
        [
          "Suma las frecuencias para obtener n y calcula n ÷ 2 = 8.",
          "Arma las frecuencias acumuladas Fᵢ hasta alcanzar o superar 8.",
          "Aplica Me = 15 + ((8 − 4) ÷ 5) × 5.",
        ],
        {
          intent: "transfer",
          errors: [
            { value: 17.5, feedback: "17,5 es la marca de clase del intervalo [15 − 20>; aplica la fórmula exacta con F_ant = 4 y fᵢ = 5." },
            { value: 15, feedback: "15 es el límite inferior Lᵢ; falta sumar ((8 − 4) ÷ 5) × 5 = 4." },
          ],
        },
      ),
      {
        kind: "table",
        caption: "Torneo de baloncesto (16 jugadores)",
        head: ["Puntos", "Jugadores (fᵢ)"],
        rows: [
          ["[10 − 15>", 4],
          ["[15 − 20>", 5],
          ["[20 − 25>", 4],
          ["[25 − 30]", 3],
        ],
      },
    ),
    outcome:
      "Ya puedes organizar grandes grupos de datos en intervalos y calcular con precisión su media agrupada, mediana exacta y moda exacta.",
    commonErrors: [
      "Olvidar cerrar el último intervalo con corchete ] para incluir al dato mayor.",
      "Dividir Σ xᵢ · fᵢ entre la cantidad de intervalos k en vez del total de datos n.",
      "Usar la frecuencia acumulada del mismo intervalo mediano en lugar de la anterior (F_ant).",
      "Confundir el intervalo con mayor frecuencia (modal) con el intervalo donde cae la mediana.",
    ],
  }),
  defineLesson({
    id: "probabilidad-simple",
    unitId: "datos",
    title: "Probabilidad de un suceso",
    objective:
      "Calcular la probabilidad de un suceso con resultados equiprobables, expresarla como fracción, decimal y porcentaje, y usar el complemento.",
    purpose:
      "Para planificar el mantenimiento hay que estimar qué tan probable es que falle un componente elegido al azar.",
    prerequisites: ["fraccion-decimal-porcentaje"],
    legacyModuleIds: ["medicion-d9", "medicion-d10"],
    visual: "probability",
    vocabulary: [
      { term: "Suceso", meaning: "Un resultado o conjunto de resultados de un experimento aleatorio." },
      { term: "Equiprobable", meaning: "Que todos los resultados tienen la misma posibilidad." },
      { term: "Complemento", meaning: "Que el suceso no ocurra: P(no A) = 1 − P(A)." },
    ],
    sections: [
      {
        title: "Casos favorables entre casos posibles",
        paragraphs: [
          "Si una caja tiene 3 fusibles rojos y 5 azules y se saca uno al azar, hay 8 casos posibles igual de probables. Sacar rojo tiene 3 casos favorables: P(rojo) = 3/8.",
          "Esta regla vale solo si todos los resultados son igual de probables.",
        ],
        formula: "P(A) = casos favorables ÷ casos posibles",
      },
      {
        title: "Entre 0 y 1",
        paragraphs: [
          "Una probabilidad va de 0 (imposible) a 1 (seguro). 3/8 = 0,375 = 37,5%.",
          "Las probabilidades de todos los resultados posibles suman 1.",
        ],
        formula: "0 ≤ P(A) ≤ 1",
      },
      {
        title: "El complemento",
        paragraphs: [
          "P(no rojo) = 1 − 3/8 = 5/8. A veces es más fácil calcular lo contrario y restar de 1.",
          "Probable no es seguro: con P = 0,9, el suceso puede no ocurrir. Y un resultado que no salió en varios intentos no se vuelve «más debido».",
        ],
        formula: "P(no A) = 1 − P(A)",
      },
    ],
    examples: [
      ex("Se lanza un dado. ¿Cuál es la probabilidad de obtener un número mayor que 4?", [
        ["Casos posibles: 6", "Los resultados 1 a 6 son equiprobables."],
        ["Favorables: 5 y 6 → 2", "«Mayor que 4» no incluye el 4: solo cumplen 5 y 6."],
        ["P = 2/6 = 1/3", "Favorables entre posibles; simplificamos dividiendo entre 2."],
      ], "P(mayor que 4) = 1/3 ≈ 33%."),
      ex("De 40 sensores, 6 están averiados. Se elige uno al azar. ¿Probabilidad de que funcione?", [
        ["P(averiado) = 6/40", "Es más rápido contar los averiados: 6 de los 40 posibles."],
        ["P(funciona) = 1 − 6/40", "Funcionar es el complemento de estar averiado: las dos probabilidades suman 1."],
        ["= 34/40 = 0,85 = 85%", "Comprobación directa: funcionan 40 − 6 = 34 sensores de 40."],
      ], "Funciona con probabilidad 0,85."),
    ],
    diagnostic: [
      n("d-1", "Simplifica 4/12 y escribe la fracción irreducible.", 1 / 3, ["4 y 12 tienen como divisor común el 4.", "4 ÷ 4 = 1 y 12 ÷ 4 = 3, así que 4/12 = 1/3, que ya no se puede simplificar."], ["Busca un divisor común.", "4 divide a 4 y a 12.", "1/3."]),
      n("d-2", "Escribe 3/4 como porcentaje (el número antes de %).", 75, ["Un porcentaje dice cuántas partes de cada 100, y 3/4 = 75/100, multiplicando ambos términos por 25.", "75/100 = 75%."], ["3 ÷ 4.", "0,75 × 100.", "75."]),
      c("d-3", "Al lanzar una moneda, ¿cuántos resultados posibles hay?", ["1", "2", "4"], 1, "Cara o cruz."),
    ],
    practiceCorrection: errorFollowup("Una bolsa tiene 3 fichas rojas y 5 azules. Si se extrae una al azar, ¿cuál es la probabilidad de obtener una roja?", 0.375, "Hay 3 casos favorables y 3 + 5 = 8 fichas posibles en total.", "La probabilidad es 3/8; el denominador cuenta todas las fichas, no solo las azules."),
    questions(v) {
      const [red, blue] = [[3, 5], [4, 6], [2, 7], [5, 3], [6, 9], [7, 5]][v],
        [total, broken] = [[40, 6], [25, 4], [50, 9], [20, 3], [80, 12], [60, 15]][v],
        [die, label] = [[4, "mayor que 4"], [3, "menor que 3"], [5, "par o igual a 5"], [2, "múltiplo de 3"], [6, "menor que 7"], [1, "igual a 6"]][v] as [number, string],
        [r2, b2, g2] = [[2, 3, 1], [4, 1, 3], [3, 4, 2], [5, 2, 3], [1, 4, 2], [6, 2, 4]][v];
      const favDie = { 4: 2, 3: 2, 5: 4, 2: 2, 6: 6, 1: 1 }[die]!;
      return [
        [
          c(
              "q0",
              "¿Cuándo se puede calcular una probabilidad como casos favorables ÷ casos posibles?",
              [
                "Cuando todos los resultados son igual de probables",
                ["Siempre, en cualquier experimento", "Si los resultados no son equiprobables, la regla no vale (una moneda trucada, por ejemplo)."],
                ["Solo con dados", "Vale para cualquier experimento con resultados equiprobables."],
              ],
              0,
              "La regla de Laplace exige resultados equiprobables.",
            ),
          c(
              "q0",
              "Una moneda salió cara cinco veces seguidas. ¿Qué es más probable en el siguiente lanzamiento?",
              [
                ["Cruz, porque «le toca»", "Los lanzamientos son independientes: la moneda no recuerda."],
                ["Cara, porque está en racha", "Tampoco: cada lanzamiento sigue siendo 1/2."],
                "Ambas tienen probabilidad 1/2",
              ],
              2,
              "Los resultados anteriores no cambian la probabilidad de un lanzamiento independiente.",
            ),
          fig(c(
            "q0",
            "Una caja tiene 1 fusible rojo y 9 azules. Alguien dice que P(rojo) = 1/2 porque «sale rojo o no sale». ¿Qué falla?",
            [
              ["Nada: hay dos resultados posibles", "Rojo y azul no son igual de probables: hay 9 azules por cada rojo."],
              "Los dos resultados no son equiprobables: cada fusible es un caso, y P(rojo) = 1/10",
              ["Debería ser 1/9", "Se divide entre los 10 fusibles posibles, no solo entre los azules."],
            ],
            1,
            "Favorables ÷ posibles solo vale con resultados equiprobables: 1 fusible rojo de 10.",
          ), { kind: "bag", items: [{ color: "rojo", count: 1 }, { color: "azul", count: 9 }] }),
        ][v % 3],
        fig(n(
          "q1",
          `Una caja tiene ${red} fusibles rojos y ${blue} azules. Se saca uno al azar. ¿Cuál es la probabilidad de que sea rojo?`,
          red / (red + blue),
          [`Cada fusible tiene la misma posibilidad de salir: hay ${red} + ${blue} = ${red + blue} casos posibles.`, `Favorables: los ${red} fusibles rojos.`, `P(rojo) = favorables ÷ posibles = ${red}/${red + blue}.`],
          ["Cuenta todos los fusibles.", "Cuenta los rojos.", `${red}/${red + blue}.`],
          { errors: [{ value: red / blue, feedback: "Dividiste rojos entre azules. Los casos posibles son todos los fusibles." }] },
        ), { kind: "bag", items: [{ color: "rojo", count: red }, { color: "azul", count: blue }] }),
        fig(n(
          "q2",
          `Completa: si P(rojo) = ${red}/${red + blue}, entonces P(no rojo) = 1 − ${red}/${red + blue} = __.`,
          blue / (red + blue),
          [`«No rojo» es el complemento de «rojo»: sus probabilidades suman 1.`, `1 = ${red + blue}/${red + blue}, así que 1 − ${red}/${red + blue} = ${blue}/${red + blue}.`, `Comprobación: hay ${blue} fusibles que no son rojos de ${red + blue}.`],
          ["Las probabilidades de rojo y no rojo suman 1.", `Escribe 1 como ${red + blue}/${red + blue}.`, "Resta."],
          { step: true, errors: [{ value: red / (red + blue), feedback: "Esa es la probabilidad de rojo. Se pide la contraria." }] },
        ), { kind: "bag", items: [{ color: "rojo", count: red }, { color: "azul", count: blue }] }),
        n(
          "q3",
          `Se lanza un dado de seis caras. ¿Cuál es la probabilidad de obtener un número ${label}?`,
          favDie / 6,
          [`Las 6 caras del dado son igual de probables: hay 6 casos posibles.`, `Contamos las caras que cumplen la condición: ${favDie}.`, `P = ${favDie}/6.`],
          ["Escribe los resultados posibles: 1 a 6.", "Marca los que cumplen la condición.", "Divide favorables entre 6."],
          { errors: [{ value: (6 - favDie) / 6, feedback: "Contaste los casos que no cumplen la condición." }].filter((e) => e.value !== favDie / 6) },
        ),
        fig(c(
          "q4",
          `Alguien dice que P(rojo) = ${red}/${blue} porque hay ${red} rojos y ${blue} azules. ¿Qué falla?`,
          [
            ["Nada, está bien", `${red}/${blue} compara rojos con azules; no es una probabilidad.`],
            `Los casos posibles son todos los fusibles: P = ${red}/${red + blue}`,
            [`Debía restar: ${blue - red}`, "La probabilidad es un cociente entre favorables y posibles."],
          ],
          1,
          "Una razón parte-parte no es una probabilidad: hay que dividir entre el total.",
        ), { kind: "bag", items: [{ color: "rojo", count: red }, { color: "azul", count: blue }] }),
        n(
          "q5",
          `De ${total} sensores, ${broken} están averiados. Se elige uno al azar. ¿Cuál es la probabilidad de que funcione? Escríbela en porcentaje (el número antes de %).`,
          ((total - broken) / total) * 100,
          [`P(funciona) = ${total - broken}/${total} = ${fmt((total - broken) / total)}.`, `${fmt(((total - broken) / total) * 100)}%.`],
          ["Cuenta los que funcionan.", "Divide entre el total.", "Multiplica por 100."],
          {
            intent: "transfer",
            unit: "%",
            errors: [{ value: (broken / total) * 100, feedback: "Esa es la probabilidad de que esté averiado." }],
          },
        ),
        fig(n(
          "q6",
          `Una bolsa tiene ${r2} ${r2 === 1 ? "ficha roja" : "fichas rojas"}, ${b2} ${b2 === 1 ? "azul" : "azules"} y ${g2} ${g2 === 1 ? "verde" : "verdes"}. ¿Cuántas fichas verdes hay que añadir para que la probabilidad de sacar verde sea 1/2?`,
          r2 + b2 - g2,
          [`Para P(verde) = 1/2, las verdes deben ser tantas como las demás: ${r2 + b2}.`, `Hay que añadir ${r2 + b2} − ${g2} = ${r2 + b2 - g2}.`],
          ["P = 1/2 significa que la mitad de las fichas son verdes.", `Las no verdes son ${r2 + b2}.`, "Iguala las verdes a las no verdes."],
          {
            intent: "transfer",
            unit: "fichas",
            errors: [{ value: (r2 + b2 + g2) / 2 - g2, feedback: "Al añadir fichas, el total también cambia: compara verdes con no verdes." }].filter((e) => e.value !== r2 + b2 - g2),
          },
        ), { kind: "bag", items: [{ color: "rojo", count: r2 }, { color: "azul", count: b2 }, { color: "verde", count: g2 }] }),
      ];
    },
    application: fig(n(
      "app",
      "Un lote tiene 50 baterías: 35 buenas, 10 con carga baja y 5 defectuosas. Se elige una al azar. ¿Qué probabilidad hay de que se pueda usar (buena o con carga baja)? Escríbela en decimal.",
      0.9,
      ["Favorables: 35 + 10 = 45.", "P = 45/50 = 0,9.", "También: 1 − 5/50 = 0,9."],
      ["Cuenta las baterías que se pueden usar.", "Divide entre 50.", "O resta de 1 la probabilidad de defectuosa."],
      {
        intent: "transfer",
        errors: [
          { value: 0.7, feedback: "Solo contaste las buenas: las de carga baja también se pueden usar." },
          { value: 0.1, feedback: "Esa es la probabilidad de defectuosa." },
        ],
      },
    ), { kind: "table", head: ["Estado", "Baterías"], rows: [["Buenas", 35], ["Carga baja", 10], ["Defectuosas", 5]], rowHeads: true }),
    outcome: "Puedes estimar con números qué tan probable es encontrar un componente averiado.",
    commonErrors: [
      "Dividir favorables entre desfavorables.",
      "Creer que un resultado «toca» después de una racha.",
      "Aplicar la regla de Laplace con resultados no equiprobables.",
    ],
  }),
  defineLesson({
    id: "probabilidad-compuesta",
    unitId: "datos",
    title: "Experimentos compuestos",
    objective:
      "Contar los resultados de experimentos de dos etapas con tablas o diagramas y calcular probabilidades de sucesos compuestos.",
    purpose:
      "Una ruta pasa por dos semáforos y dos centrales pueden fallar a la vez. Para estimar esas situaciones hay que combinar probabilidades.",
    prerequisites: ["probabilidad-simple", "fracciones-producto-cociente"],
    legacyModuleIds: ["medicion-d10", "medicion-d9"],
    visual: "tree",
    vocabulary: [
      { term: "Espacio muestral", meaning: "Conjunto de todos los resultados posibles." },
      { term: "Sucesos independientes", meaning: "El resultado de uno no cambia la probabilidad del otro." },
    ],
    sections: [
      {
        title: "Contar con una tabla",
        paragraphs: [
          "Al lanzar dos dados hay 6 × 6 = 36 resultados igual de probables. Una tabla de doble entrada los muestra todos.",
          "Sumar 7 ocurre en 6 casillas: (1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1). P(suma 7) = 6/36 = 1/6.",
        ],
        formula: "resultados = 6 × 6 = 36",
      },
      {
        title: "Multiplicar para «y»",
        paragraphs: [
          "Si dos sucesos son independientes, la probabilidad de que ocurran ambos es el producto: P(cara y cara) = 1/2 × 1/2 = 1/4.",
          "Tiene sentido: de los 4 resultados posibles (CC, CX, XC, XX), solo uno es cara-cara.",
        ],
        formula: "P(A y B) = P(A) × P(B), si son independientes",
      },
      {
        title: "«Al menos uno» con el complemento",
        paragraphs: [
          "P(al menos una cara en dos lanzamientos) = 1 − P(ninguna) = 1 − 1/4 = 3/4.",
          "Con extracciones sin reemplazo, la segunda probabilidad cambia: de 3 rojas y 2 azules, sacar dos rojas seguidas es 3/5 × 2/4 = 3/10.",
        ],
        formula: "P(al menos uno) = 1 − P(ninguno)",
      },
    ],
    examples: [
      ex("Dos semáforos independientes están en verde con probabilidad 0,6 y 0,5. ¿Probabilidad de pasar ambos en verde?", [
        ["P = 0,6 × 0,5", "Ambos deben ocurrir y son independientes."],
        ["= 0,3", "El primero está en verde en 6 de cada 10 trayectos; de esos, el segundo lo está en la mitad: 3 de cada 10."],
        ["30%", "Expresamos 0,3 como porcentaje: menor que cada probabilidad por separado, como debe ser."],
      ], "P(ambos verdes) = 0,3."),
      ex("Una caja tiene 4 fusibles buenos y 2 defectuosos. Se sacan dos sin devolver el primero. ¿Probabilidad de que ambos sean buenos?", [
        ["P(1.° bueno) = 4/6", "Al principio hay 4 buenos entre 6 fusibles."],
        ["P(2.° bueno | 1.° bueno) = 3/5", "Si el primero fue bueno y no se devuelve, quedan 3 buenos entre 5 fusibles."],
        ["4/6 × 3/5 = 12/30 = 2/5", "Multiplicamos las probabilidades de cada etapa de la rama «bueno, bueno»."],
      ], "P = 2/5 = 0,4. Si se devolviera el primero, sería 4/6 × 4/6 = 4/9 ≈ 0,44: sin reemplazo, la segunda etapa depende de la primera."),
    ],
    diagnostic: [
      n("d-1", "¿Cuánto es 1/2 × 1/3?", 1 / 6, ["Para multiplicar fracciones, numerador por numerador y denominador por denominador.", "(1 × 1)/(2 × 3) = 1/6: la mitad de un tercio."], ["Multiplica numeradores.", "Multiplica denominadores.", "1/6."]),
      c("d-2", "Al lanzar un dado, P(sacar 6) es…", ["1/6", "1/2", "6"], 0, "Un caso favorable entre seis posibles."),
      n("d-3", "¿Cuánto es 1 − 3/8?", 5 / 8, ["Para restar de 1, se escribe el entero como fracción con el mismo denominador: 1 = 8/8.", "8/8 − 3/8 = 5/8. Comprobación: 5/8 + 3/8 = 1."], ["Escribe 1 como 8/8.", "Resta numeradores.", "5/8."]),
    ],
    practiceCorrection: errorFollowup("Una bolsa contiene 2 fichas rojas y 2 azules. Se extraen dos sin reposición. ¿Cuál es la probabilidad de obtener dos rojas?", 1 / 6, "La primera roja tiene probabilidad 2/4; después queda una roja entre tres fichas.", "Multiplicamos las probabilidades sucesivas: 2/4 × 1/3 = 1/6."),
    questions(v) {
      const target = [7, 6, 8, 5, 9, 10][v],
        ways = { 7: 6, 6: 5, 8: 5, 5: 4, 9: 4, 10: 3 }[target]!,
        [pa, pb] = [[0.6, 0.5], [0.8, 0.5], [0.7, 0.4], [0.9, 0.6], [0.5, 0.3], [0.75, 0.8]][v],
        [rr, bb] = [[3, 2], [4, 2], [5, 3], [2, 3], [4, 4], [6, 2]][v],
        tries = [2, 3, 2, 3, 2, 3][v],
        fail = [0.1, 0.2, 0.05, 0.15, 0.3, 0.25][v];
      const both = Math.round(pa * pb * 1000) / 1000;
      return [
        [
          fig(c(
              "q0",
              "¿Por qué al lanzar dos dados hay 36 resultados posibles?",
              [
                "Porque cada uno de los 6 resultados del primer dado se combina con los 6 del segundo",
                ["Porque 6 + 6 = 12 y se multiplica por 3", "No: se combinan todas las parejas, 6 × 6."],
                ["Porque las sumas van de 1 a 36", "Las sumas van de 2 a 12."],
              ],
              0,
              "En un experimento de dos etapas se combinan todos los resultados: 6 × 6.",
            ), { kind: "dice-grid" }),
          c(
              "q0",
              "¿Por qué P(cara y cara) = 1/2 × 1/2?",
              [
                ["Porque se suman las probabilidades", "Sumar daría 1: no puede ser seguro sacar dos caras."],
                "Porque de los 4 resultados equiprobables (CC, CX, XC, XX), solo uno es CC",
                ["Porque las monedas dependen una de otra", "Son independientes; por eso se multiplica."],
              ],
              1,
              "Para sucesos independientes, P(A y B) = P(A) × P(B).",
            ),
          c(
            "q0",
            "Se lanzan una moneda y un dado. ¿Cuántos resultados posibles hay?",
            [
              ["8, porque 2 + 6 = 8", "No se suman: cada lado de la moneda se combina con cada cara del dado."],
              "12, porque 2 × 6 = 12",
              ["6, los resultados del dado", "Cada cara del dado puede salir con cara o con cruz."],
            ],
            1,
            "Principio multiplicativo: 2 × 6 = 12 resultados igual de probables.",
          ),
        ][v % 3],
        fig(n(
          "q1",
          `Se lanzan dos dados. ¿Cuál es la probabilidad de que la suma sea ${target}?`,
          ways / 36,
          [`Con dos dados hay 6 × 6 = 36 resultados igual de probables.`, `En la tabla de doble entrada, ${ways} casillas suman ${target}.`, `P = ${ways}/36 ≈ ${fmt(ways / 36)}.`],
          ["Haz una tabla de 6 × 6.", `Marca las casillas que suman ${target}.`, `Divide entre 36.`],
          { errors: [{ value: 1 / 11, feedback: "Las 11 sumas posibles no son igual de probables: cuenta casillas en la tabla de 36." }] },
        ), { kind: "dice-grid" }),
        n(
          "q2",
          `Completa: dos sucesos independientes tienen probabilidades ${fmt(pa)} y ${fmt(pb)}; P(ambos) = ${fmt(pa)} × ${fmt(pb)} = __.`,
          both,
          [`Para que ocurran los dos sucesos se multiplican sus probabilidades, porque son independientes.`, `${fmt(pa)} × ${fmt(pb)} = ${fmt(both)}.`, `El resultado es menor que cada probabilidad por separado, como debe ser.`],
          ["«Ambos» con sucesos independientes: se multiplica.", `${fmt(pa)} × ${fmt(pb)}.`, `${fmt(both)}.`],
          { step: true, errors: [{ value: pa + pb, feedback: "Sumaste; para que ocurran ambos se multiplica." }] },
        ),
        fig(n(
          "q3",
          `Una bolsa tiene ${rr} fichas rojas y ${bb} azules. Se sacan dos sin devolver. ¿Cuál es la probabilidad de que ambas sean rojas?`,
          (rr / (rr + bb)) * ((rr - 1) / (rr + bb - 1)),
          [`Primera extracción: ${rr} rojas de ${rr + bb}, P = ${rr}/${rr + bb}.`, `Sin devolverla quedan ${rr - 1} rojas de ${rr + bb - 1}: P = ${rr - 1}/${rr + bb - 1}.`, `P = ${rr}/${rr + bb} × ${rr - 1}/${rr + bb - 1} = ${fmt((rr / (rr + bb)) * ((rr - 1) / (rr + bb - 1)))}.`],
          ["Sin devolver, cambian las fichas en la segunda extracción.", "Queda una roja menos y una ficha menos.", "Multiplica las dos probabilidades."],
          { errors: [{ value: (rr / (rr + bb)) ** 2, feedback: "Eso sería con reemplazo. Sin devolver, la segunda probabilidad cambia." }] },
        ), { kind: "bag", items: [{ color: "rojo", count: rr }, { color: "azul", count: bb }] }),
        [
          c(
            "q4",
            "Alguien dice que la probabilidad de sacar al menos una cara en dos lanzamientos es 1/2 + 1/2 = 1. ¿Qué falla?",
            [
              ["Nada: es seguro", "Puede salir cruz-cruz, así que no es seguro."],
              ["Debía multiplicar: 1/4", "1/4 es la probabilidad de dos caras."],
              "Sumar cuenta dos veces el caso cara-cara; se calcula 1 − P(ninguna) = 3/4",
            ],
            2,
            "Para «al menos uno», conviene restar de 1 la probabilidad de ninguno.",
          ),
          fig(c(
            "q4",
            "Una bolsa tiene 2 fichas rojas y 3 azules. Se sacan dos sin devolver y alguien calcula P(dos rojas) = 2/5 × 2/5. ¿Qué falla?",
            [
              ["Nada: cada extracción tiene probabilidad 2/5", "Sin devolución, en la segunda queda una roja menos y una ficha menos."],
              "La segunda probabilidad es 1/4: P = 2/5 × 1/4 = 1/10",
              ["Debía sumar: 2/5 + 2/5", "Para que ocurran las dos cosas se multiplica, no se suma."],
            ],
            1,
            "Sin reemplazo, la segunda etapa cambia: 2/5 × 1/4 = 2/20 = 1/10.",
          ), { kind: "bag", items: [{ color: "rojo", count: 2 }, { color: "azul", count: 3 }] }),
          c(
            "q4",
            "Dos semáforos independientes están en verde con probabilidad 0,5 cada uno. Alguien dice que P(los dos en verde) = 0,5 + 0,5 = 1. ¿Qué falla?",
            [
              ["Nada: es seguro", "Alguno puede estar en rojo, así que no es seguro."],
              "Para que ocurran ambos se multiplica: 0,5 × 0,5 = 0,25",
              ["Debía restar: 0,5 − 0,5 = 0", "Ambos pueden estar en verde: la probabilidad no es 0."],
            ],
            1,
            "Si los sucesos son independientes, P(A y B) = P(A) × P(B).",
          ),
        ][v % 3],
        fig(n(
          "q5",
          `Dos semáforos independientes están en verde con probabilidades ${fmt(pa)} y ${fmt(pb)}. ¿Cuál es la probabilidad de encontrar los dos en verde?`,
          both,
          [`P = ${fmt(pa)} × ${fmt(pb)} = ${fmt(both)}.`],
          ["Deben ocurrir ambos.", "Son independientes.", "Multiplica."],
          { intent: "transfer", errors: [{ value: pa + pb, feedback: "Sumar no sirve para «ambos»: se multiplica." }] },
        ), { kind: "tree", first: [{ label: "1.° verde", p: fmt(pa) }, { label: "1.° no", p: fmt(1 - pa) }], second: [[{ label: "2.° verde", p: fmt(pb) }, { label: "2.° no", p: fmt(1 - pb) }], [{ label: "2.° verde", p: fmt(pb) }, { label: "2.° no", p: fmt(1 - pb) }]] }),
        n(
          "q6",
          `Una central falla un día con probabilidad ${fmt(fail)}, de forma independiente cada día. ¿Cuál es la probabilidad de que falle al menos una vez en ${tries} días?`,
          Math.round((1 - (1 - fail) ** tries) * 100000) / 100000,
          [`P(no falla ningún día) = ${fmt(1 - fail)} elevado a ${tries} = ${fmt((1 - fail) ** tries)}.`, `P(al menos un fallo) = 1 − ${fmt((1 - fail) ** tries)} = ${fmt(1 - (1 - fail) ** tries)}.`],
          ["«Al menos una vez» es el complemento de «ninguna vez».", `Calcula ${fmt(1 - fail)} elevado a ${tries}.`, "Resta de 1."],
          {
            intent: "transfer",
            errors: [{ value: Math.round(fail * tries * 100000) / 100000, feedback: "Sumar las probabilidades cuenta dos veces los días con más de un fallo: usa el complemento." }],
          },
        ),
      ];
    },
    application: fig(n(
      "app",
      "Un mensaje de emergencia se envía por dos redes independientes. La red A falla con probabilidad 0,2 y la B con 0,3. ¿Cuál es la probabilidad de que el mensaje llegue por al menos una red?",
      0.94,
      ["No llega si fallan ambas: 0,2 × 0,3 = 0,06.", "Llega por al menos una: 1 − 0,06 = 0,94."],
      ["¿Cuándo no llega el mensaje?", "Multiplica las probabilidades de fallo.", "Resta de 1."],
      {
        intent: "transfer",
        errors: [
          { value: 0.56, feedback: "0,8 × 0,7 es la probabilidad de que lleguen por ambas. Basta con una." },
          { value: 0.06, feedback: "Esa es la probabilidad de que fallen las dos." },
        ],
      },
    ), { kind: "tree", first: [{ label: "A falla", p: "0,2" }, { label: "A llega", p: "0,8" }], second: [[{ label: "B falla", p: "0,3" }, { label: "B llega", p: "0,7" }], [{ label: "B falla", p: "0,3" }, { label: "B llega", p: "0,7" }]] }),
    outcome: "Puedes estimar la fiabilidad de sistemas con varias partes que pueden fallar.",
    commonErrors: [
      "Sumar probabilidades cuando deben ocurrir ambos sucesos.",
      "Tratar como equiprobables las sumas de dos dados.",
      "Olvidar que sin reemplazo cambia la segunda probabilidad.",
    ],
  }),
];
