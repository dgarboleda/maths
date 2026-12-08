import { errorFollowup } from "./errorFollowup";
import { defineLesson } from "./defineLesson";
import { choice as c, example as ex, numeric as n } from "./questions";
import { dec } from "./topicHelpers";
import { fig } from "./figures";
import type { Lesson } from "./types";

/** Áreas sombreadas y circunferencia (elementos, ángulos, tangente y cuerda). */

const PI = 3.14;
const r2 = (x: number) => Math.round(x * 100) / 100;

// ── Áreas sombreadas ──────────────────────────────────────────────────
/** Marcos: [ancho, alto, ancho del hueco, alto del hueco]. */
const FRAMES: [number, number, number, number][] = [
  [10, 8, 6, 4],
  [12, 9, 8, 5],
  [14, 10, 10, 6],
  [11, 8, 7, 4],
  [15, 12, 11, 8],
  [9, 7, 5, 3],
];

export const SHADED_LESSONS: Lesson[] = [
  defineLesson({
    id: "areas-sombreadas",
    unitId: "geometria",
    title: "Áreas sombreadas: restar y sumar regiones",
    objective:
      "Calcular el área de una región sombreada descomponiéndola en figuras conocidas: restar la parte que no se sombrea (marcos, esquinas, coronas) o sumar las partes que la forman (ventanas y figuras compuestas).",
    purpose:
      "Pintar un marco, cubrir las esquinas de un azulejo con un círculo o poner vidrio en una ventana con arco exige calcular un área que no es de una figura simple. Se resuelve con las áreas que ya conoces.",
    prerequisites: ["areas-poligonos", "circulo"],
    legacyModuleIds: [],
    visual: "shaded",
    vocabulary: [
      { term: "Región sombreada", meaning: "Parte de una figura cuya área se pide; el resto de la figura no se cuenta." },
      { term: "Hueco", meaning: "Parte que está dentro de la figura pero no se sombrea; su área se resta." },
      { term: "Círculo inscrito", meaning: "Círculo que toca todos los lados de un cuadrado; su diámetro es igual al lado." },
      { term: "Corona circular", meaning: "Región entre dos círculos con el mismo centro: el grande menos el pequeño." },
    ],
    sections: [
      {
        title: "Restar: todo menos lo que no se sombrea",
        paragraphs: [
          "Si la región sombreada rodea una parte que no se cuenta, calcula el área de la figura completa y réstale la del hueco. Un marco de 12 cm por 9 cm con un hueco de 8 cm por 5 cm mide 12 × 9 − 8 × 5 = 108 − 40 = 68 cm².",
          "Restar sirve porque el hueco está dentro de la figura completa: su área ya estaba incluida y hay que quitarla.",
        ],
        formula: "A(sombreada) = A(figura completa) − A(parte sin sombrear)",
      },
      {
        title: "Sumar: las partes de una figura compuesta",
        paragraphs: [
          "Si la región sombreada es toda la figura y está formada por partes que no se superponen, calcula cada parte y suma. Una ventana con un semicírculo sobre un rectángulo suma el área del rectángulo y la mitad del área del círculo.",
          "Antes de elegir, pregúntate si la parte pedida está dentro de otra (se resta) o al lado de otra (se suma).",
        ],
        formula: "ventana → A = base × altura + π × r² ÷ 2",
      },
      {
        title: "Círculos dentro de cuadrados y coronas",
        paragraphs: [
          "Un círculo que toca los cuatro lados de un cuadrado tiene el diámetro igual al lado, así que su radio es el lado dividido entre 2. Las esquinas sombreadas miden el área del cuadrado menos el área del círculo.",
          "En una corona circular se resta el círculo pequeño del grande: π × R² − π × r². Usa el radio, no el diámetro, en cada círculo.",
        ],
        formula: "esquinas → A = lado² − π × (lado ÷ 2)²;  corona → A = π × R² − π × r²",
      },
    ],
    examples: [
      ex(
        "Una foto de 20 cm por 15 cm lleva un marco de 2 cm de grosor por todos los lados. ¿Cuál es el área del marco?",
        [
          ["20 × 15 = 300", "Primero el área del rectángulo completo, con el marco incluido."],
          ["(20 − 4) × (15 − 4) = 16 × 11 = 176", "El hueco pierde 2 cm de cada lado, así que sus medidas bajan 4 cm en total, no 2."],
          ["300 − 176 = 124 cm²", "El marco es todo el rectángulo menos el hueco que ocupa la foto."],
        ],
        "El marco mide 124 cm². Es más que 2 × 20 × 2, porque en las esquinas el marco ocupa más espacio.",
      ),
      ex(
        "Un cuadrado de 10 cm de lado tiene un círculo que toca sus cuatro lados. ¿Cuánto miden las esquinas sombreadas? Usa π ≈ 3,14.",
        [
          ["10 ÷ 2 = 5", "El diámetro del círculo es el lado del cuadrado; el radio es la mitad."],
          ["3,14 × 5² = 78,5", "Área del círculo: π × r²."],
          ["10 × 10 − 78,5 = 21,5 cm²", "Las esquinas son el cuadrado menos el círculo."],
        ],
        "Las cuatro esquinas suman 21,5 cm². Tiene sentido: el círculo cubre casi todo el cuadrado y deja poco.",
      ),
    ],
    diagnostic: [
      n("d-1", "¿Cuál es el área de un rectángulo de 9 cm por 6 cm?", 54, ["El área de un rectángulo es base por altura.", "9 × 6 = 54 cm²."], ["Multiplica la base por la altura.", "9 × 6.", "Es 54."], { unit: "cm²" }),
      n("d-2", "¿Cuál es el área de un círculo de radio 5 cm? Usa π ≈ 3,14.", 78.5, ["El área del círculo es π por el radio al cuadrado.", "3,14 × 5² = 3,14 × 25 = 78,5 cm²."], ["Usa A = π × r².", "5² = 25.", "Multiplica 3,14 × 25."], { unit: "cm²" }),
      c("d-3", "Un cuadrado de 10 cm de lado tiene dentro un cuadrado más pequeño de 4 cm de lado. ¿Cómo se halla el área de la parte que queda fuera del pequeño?", ["Sumando las dos áreas", "Restando el área pequeña de la grande: 100 − 16", "Multiplicando 10 por 4"], 1, "La parte pequeña está dentro de la grande, así que su área se resta: 100 − 16 = 84."),
    ],
    practiceCorrection: errorFollowup(
      "Un cuadrado de 6 cm de lado tiene un hueco cuadrado de 2 cm de lado. ¿Cuál es el área del marco, en centímetros cuadrados?",
      32,
      "El área del marco es el área del cuadrado completo menos la del hueco; no se suman.",
      "6 × 6 − 2 × 2 = 36 − 4 = 32 centímetros cuadrados.",
    ),
    questions(v) {
      const [W, H, w, h] = FRAMES[v];
      const frame = W * H - w * h;
      const L = [8, 12, 6, 16, 14, 20][v];
      const r = L / 2;
      const circle = r2(PI * r * r);
      const corners = r2(L * L - circle);
      const [B, Ht] = [[10, 6], [8, 5], [12, 4], [14, 6], [9, 8], [16, 5]][v];
      const [wb, wh] = [[6, 4], [8, 5], [10, 6], [4, 3], [12, 7], [14, 8]][v];
      const wr = wb / 2;
      const semi = r2((PI * wr * wr) / 2);
      const win = r2(wb * wh + semi);
      const [QW, QH, qw, qh] = FRAMES[(v + 2) % 6];
      const hole6 = qw * qh;
      const marco6 = QW * QH - hole6;
      const concept = [
        fig(c(
          "q0",
          `Un marco rectangular de ${W} cm por ${H} cm tiene un hueco de ${w} cm por ${h} cm. ¿Cómo se halla el área del marco sombreado?`,
          [
            `Restando el área del hueco del área del rectángulo completo: ${W} × ${H} − ${w} × ${h}`,
            [`Sumando los cuatro lados del marco`, "Sumar lados da un perímetro, no un área."],
            [`Multiplicando el ancho del marco por su grosor`, "Eso solo cubre una banda y no cuenta el resto del marco."],
          ],
          0,
          `El hueco está dentro del rectángulo, así que se quita: ${W * H} − ${w * h} = ${frame} cm².`,
        ), { kind: "shaded", shape: "frame", base: `${W} cm`, height: `${H} cm`, hole: [`${w} cm`, `${h} cm`] }),
        fig(c(
          "q0",
          `Un círculo toca los cuatro lados de un cuadrado de ${L} cm de lado. ¿Qué radio usas para calcular el área del círculo?`,
          [
            [`${L} cm, porque es el lado del cuadrado`, "El lado es el diámetro del círculo, no su radio."],
            `${r} cm, porque el diámetro es el lado y el radio es la mitad`,
            [`${L * L} cm, porque es el área del cuadrado`, "Un área no se usa como radio."],
          ],
          1,
          `El círculo toca los lados opuestos, así que su diámetro es ${L} cm y su radio, ${L} ÷ 2 = ${r} cm.`,
        ), { kind: "shaded", shape: "square-circle", base: `${L} cm` }),
        fig(c(
          "q0",
          `Una ventana es un rectángulo de ${wb} m por ${wh} m con un semicírculo encima. ¿Por qué el área del semicírculo se suma?`,
          [
            ["Porque siempre se suman las áreas", "A veces se restan: depende de si la parte está dentro o fuera."],
            ["Porque el semicírculo es más pequeño", "El tamaño no decide si se suma o se resta."],
            "Porque el semicírculo está fuera del rectángulo: son dos partes separadas que forman la ventana",
          ],
          2,
          "Cuando las partes no se superponen y todas se sombrean, el área total es la suma de las áreas.",
        ), { kind: "shaded", shape: "rect-semicircle", base: `${wb} m`, height: `${wh} m` }),
      ][v % 3];
      return [
        concept,
        fig(n(
          "q1",
          `Un marco rectangular mide ${W} cm de ancho y ${H} cm de alto, y tiene un hueco de ${w} cm por ${h} cm. ¿Cuál es el área del marco?`,
          frame,
          [`Rectángulo completo → ${W} × ${H} = ${W * H} cm².`, `Hueco → ${w} × ${h} = ${w * h} cm². Marco → ${W * H} − ${w * h} = ${frame} cm².`],
          ["La figura completa menos el hueco.", `${W} × ${H} y ${w} × ${h}.`, `Resta ${w * h} de ${W * H}.`],
          { unit: "cm²", errors: [{ value: W * H, feedback: "Ese es el rectángulo completo: falta restar el hueco." }, { value: w * h, feedback: "Ese es el área del hueco, que es justo lo que no se sombrea." }] },
        ), { kind: "shaded", shape: "frame", base: `${W} cm`, height: `${H} cm`, hole: [`${w} cm`, `${h} cm`] }),
        fig(n(
          "q2",
          `Un círculo toca los cuatro lados de un cuadrado de ${L} cm de lado. Para hallar el área de las esquinas, primero necesitas el radio del círculo. ¿Cuánto mide?`,
          r,
          [`El círculo toca lados opuestos, así que su diámetro es el lado: ${L} cm.`, `Radio = ${L} ÷ 2 = ${r} cm.`],
          ["El diámetro del círculo es igual al lado del cuadrado.", "El radio es la mitad del diámetro.", `Divide ${L} entre 2.`],
          { step: true, unit: "cm", errors: [{ value: L, feedback: "Ese es el diámetro, que coincide con el lado; el radio es la mitad." }] },
        ), { kind: "shaded", shape: "square-circle", base: `${L} cm`, radius: "?" }),
        fig(n(
          "q3",
          `Un azulejo cuadrado de ${L} cm de lado lleva un círculo pintado que toca sus cuatro lados. ¿Cuántos centímetros cuadrados quedan sin pintar en las esquinas? Usa π ≈ 3,14.`,
          corners,
          [`Radio = ${L} ÷ 2 = ${r} cm. Círculo → 3,14 × ${r}² = ${dec(circle)} cm².`, `Esquinas → ${L} × ${L} − ${dec(circle)} = ${dec(corners)} cm².`],
          [`El radio es la mitad de ${L}.`, `Área del círculo → 3,14 × ${r}².`, `Resta el círculo de ${L * L}.`],
          { unit: "cm²", errors: [{ value: circle, feedback: "Ese es el área del círculo; las esquinas son lo que queda fuera de él." }, { value: r2(PI * L * L), feedback: `Usaste el diámetro (${L}) como radio; el radio es ${r}.` }] },
        ), { kind: "shaded", shape: "square-circle", base: `${L} cm` }),
        fig(c(
          "q4",
          `En un rectángulo de ${B} cm por ${Ht} cm se dibuja un triángulo con la misma base y la misma altura, y se sombrea lo que queda fuera del triángulo. Alguien calcula ${B} × ${Ht} + ${B} × ${Ht} ÷ 2 = ${B * Ht + (B * Ht) / 2} cm². ¿Qué error cometió?`,
          [
            [`Ninguno: el sombreado es la suma del rectángulo y el triángulo`, "El triángulo está dentro del rectángulo: sumarlo cuenta esa parte dos veces."],
            `Sumó el triángulo, pero debía restarlo: ${B * Ht} − ${(B * Ht) / 2} = ${(B * Ht) / 2} cm²`,
            [`Faltó multiplicar el resultado por 2`, "El sombreado es menor que el rectángulo; multiplicar lo haría más grande."],
          ],
          1,
          "La región sombreada es lo que queda del rectángulo al quitar el triángulo; el triángulo está dentro, así que se resta.",
        ), { kind: "shaded", shape: "rect-triangle", base: `${B} cm`, height: `${Ht} cm` }),
        fig(n(
          "q5",
          `Un tragaluz tiene forma de rectángulo de ${wb} m de base y ${wh} m de altura, con un semicírculo encima cuyo diámetro es la base. ¿Cuántos metros cuadrados de vidrio lleva? Usa π ≈ 3,14.`,
          win,
          [`Rectángulo → ${wb} × ${wh} = ${wb * wh} m². Radio del semicírculo → ${wb} ÷ 2 = ${wr} m.`, `Semicírculo → 3,14 × ${wr}² ÷ 2 = ${dec(semi)} m². Total → ${wb * wh} + ${dec(semi)} = ${dec(win)} m².`],
          ["Hay dos partes: rectángulo y semicírculo.", `El radio es la mitad de ${wb}; el semicírculo es la mitad del círculo.`, "Suma las dos áreas."],
          { intent: "transfer", unit: "m²", errors: [{ value: wb * wh, feedback: "Ese es solo el rectángulo; falta el semicírculo." }, { value: r2(wb * wh + PI * wr * wr), feedback: "Usaste el círculo completo; el tragaluz solo tiene la mitad." }] },
        ), { kind: "shaded", shape: "rect-semicircle", base: `${wb} m`, height: `${wh} m` }),
        fig(n(
          "q6",
          `Un marco rectangular de ${QW} cm por ${QH} cm tiene un hueco de ${qw} cm de ancho. Si el marco sombreado mide ${marco6} cm², ¿cuánto mide el alto del hueco?`,
          qh,
          [`Área del rectángulo → ${QW} × ${QH} = ${QW * QH} cm². Hueco → ${QW * QH} − ${marco6} = ${hole6} cm².`, `Alto del hueco → ${hole6} ÷ ${qw} = ${qh} cm.`],
          ["El hueco es el rectángulo completo menos el marco.", `Calcula ${QW * QH} − ${marco6}.`, `Divide el área del hueco entre su ancho, ${qw}.`],
          { intent: "transfer", unit: "cm", errors: [{ value: hole6, feedback: "Ese es el área del hueco; falta dividirla entre su ancho." }, { value: r2((QW * QH) / qw), feedback: "Dividiste el área total; antes hay que restar el marco." }] },
        ), { kind: "shaded", shape: "frame", base: `${QW} cm`, height: `${QH} cm`, hole: [`${qw} cm`, "?"] }),
      ];
    },
    outcome: "Puedes calcular áreas sombreadas restando o sumando las figuras que las forman, y hallar una medida desconocida a partir de ellas.",
    commonErrors: [
      "Sumar el hueco en lugar de restarlo, o restar una parte que está al lado y debía sumarse.",
      "Usar el diámetro (el lado del cuadrado) como si fuera el radio del círculo inscrito.",
      "Usar el círculo completo cuando solo hay un semicírculo.",
      "Restar solo el grosor del marco una vez al calcular el hueco, cuando se pierde por los dos lados.",
    ],
    application: fig(n(
      "aplicacion",
      "Un parque circular de 20 m de radio tiene en el centro una pileta circular de 5 m de radio. ¿Cuántos metros cuadrados de césped hay? Usa π ≈ 3,14.",
      1177.5,
      ["Parque → 3,14 × 20² = 1256 m². Pileta → 3,14 × 5² = 78,5 m².", "Césped → 1256 − 78,5 = 1177,5 m²."],
      ["El césped es el círculo grande menos la pileta.", "Calcula 3,14 × 20² y 3,14 × 5².", "Resta las dos áreas."],
      { intent: "transfer", unit: "m²" },
    ), { kind: "circle", radius: "20 m", inner: "5 m" }),
  }),
];

// ── Circunferencia ────────────────────────────────────────────────────
/** Ternas pitagóricas [radio o hipotenusa..., cateto, cateto]. */
const TRIPLES: [number, number, number][] = [
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [9, 12, 15],
  [12, 16, 20],
  [3, 4, 5],
];
/** Cuerdas: [radio, distancia al centro, mitad de la cuerda]. */
const CHORDS: [number, number, number][] = [
  [5, 3, 4],
  [10, 6, 8],
  [13, 5, 12],
  [10, 8, 6],
  [17, 8, 15],
  [25, 7, 24],
];

export const CIRCUMFERENCE_LESSONS: Lesson[] = [
  defineLesson({
    id: "circunferencias",
    unitId: "geometria",
    title: "Circunferencia: arcos, ángulos, tangente y cuerda",
    objective:
      "Reconocer los elementos de la circunferencia y usar las relaciones entre ángulo central, ángulo inscrito, arco, tangente y cuerda para hallar medidas desconocidas.",
    purpose:
      "Una rueda, una pista o un reloj de pared son circunferencias. Saber cuánto abarca un ángulo o dónde toca una tangente permite medir arcos y distancias sin medirlos directamente.",
    prerequisites: ["circulo", "angulos", "pitagoras"],
    legacyModuleIds: [],
    visual: "circumference",
    vocabulary: [
      { term: "Cuerda", meaning: "Segmento que une dos puntos de la circunferencia; la más larga es el diámetro." },
      { term: "Arco", meaning: "Parte de la circunferencia entre dos de sus puntos; se mide en grados." },
      { term: "Ángulo central", meaning: "Ángulo con el vértice en el centro; mide lo mismo que el arco que abarca." },
      { term: "Ángulo inscrito", meaning: "Ángulo con el vértice sobre la circunferencia; mide la mitad del arco que abarca." },
      { term: "Tangente", meaning: "Recta que toca la circunferencia en un solo punto y es perpendicular al radio en ese punto." },
    ],
    sections: [
      {
        title: "Los elementos de la circunferencia",
        paragraphs: [
          "La circunferencia es la línea cuyos puntos están todos a la misma distancia, el radio, del centro. El círculo es la superficie que encierra.",
          "Una cuerda une dos puntos de la circunferencia; si pasa por el centro es un diámetro y mide 2r, la cuerda más larga posible. Una secante corta la circunferencia en dos puntos y una tangente la toca en uno solo.",
        ],
        formula: "diámetro = 2 × radio;  la cuerda más larga es el diámetro",
      },
      {
        title: "Ángulo central, ángulo inscrito y arco",
        paragraphs: [
          "El ángulo central mide lo mismo que su arco: un arco de 80° tiene un ángulo central de 80°. El ángulo inscrito que abarca ese mismo arco mide la mitad, 40°.",
          "Si el arco es una media vuelta (180°), el ángulo inscrito mide 90°: todo ángulo inscrito en una semicircunferencia es recto. La longitud de un arco es la fracción de la vuelta que ocupa, por la longitud de la circunferencia.",
        ],
        formula: "inscrito = arco ÷ 2;  longitud del arco = arco ÷ 360 × 2 × π × r",
      },
      {
        title: "Tangente y cuerda: triángulos rectángulos",
        paragraphs: [
          "El radio que llega al punto de tangencia es perpendicular a la tangente. Con el punto exterior P, el centro O y el punto de tangencia T se forma un triángulo rectángulo en T: PT² = OP² − r².",
          "La perpendicular del centro a una cuerda la divide en dos mitades iguales. El radio, la distancia al centro y la mitad de la cuerda forman otro triángulo rectángulo: (mitad)² = r² − d².",
        ],
        formula: "tangente → PT² = OP² − r²;  cuerda → (c ÷ 2)² = r² − d²",
      },
    ],
    examples: [
      ex(
        "En una circunferencia, un ángulo inscrito abarca un arco de 124°. ¿Cuánto miden el ángulo inscrito y el ángulo central que abarcan ese arco?",
        [
          ["central = 124°", "El ángulo central mide lo mismo que el arco que abarca."],
          ["124 ÷ 2 = 62", "El ángulo inscrito mide la mitad del arco, porque su vértice está en la circunferencia y no en el centro."],
          ["inscrito = 62°", "Comprobación → el central, 124°, es el doble del inscrito, 62°."],
        ],
        "El ángulo central mide 124° y el inscrito, 62°.",
      ),
      ex(
        "Desde un punto P situado a 17 cm del centro de una circunferencia de 8 cm de radio se traza una tangente. ¿Cuánto mide la tangente PT?",
        [
          ["OT ⊥ PT", "El radio al punto de tangencia es perpendicular a la tangente: OTP es rectángulo en T."],
          ["PT² = 17² − 8² = 289 − 64 = 225", "Pitágoras con hipotenusa OP = 17 y cateto OT = 8."],
          ["PT = 15 cm", "La raíz de 225 es 15, porque 15 × 15 = 225."],
        ],
        "La tangente mide 15 cm.",
      ),
    ],
    diagnostic: [
      n("d-1", "¿Cuántos grados tiene una vuelta completa?", 360, ["Una vuelta completa alrededor del centro mide 360°.", "Una media vuelta mide 180° y un cuarto de vuelta, 90°."], ["Piensa en el giro de un reloj hasta volver al inicio.", "Una media vuelta mide 180°.", "La vuelta completa es el doble."], { unit: "°" }),
      n("d-2", "Dos ángulos de un triángulo miden 90° y 40°. ¿Cuánto mide el tercero?", 50, ["Los ángulos de un triángulo suman 180°.", "180 − 90 − 40 = 50°."], ["Los tres ángulos suman 180°.", "Suma los dos que conoces: 130°.", "Resta ese total de 180°."], { unit: "°" }),
      c("d-3", "¿Cómo se llama el segmento que une el centro de una circunferencia con uno de sus puntos?", ["Cuerda", "Radio", "Diámetro"], 1, "El radio va del centro a la circunferencia; el diámetro la cruza por el centro y la cuerda une dos puntos cualesquiera."),
    ],
    practiceCorrection: errorFollowup(
      "Un ángulo inscrito en una circunferencia abarca un arco de 100°. ¿Cuánto mide el ángulo inscrito, en grados?",
      50,
      "El ángulo inscrito mide la mitad del arco que abarca, no el arco completo.",
      "100 ÷ 2 = 50 grados.",
    ),
    questions(v) {
      const arc = [80, 110, 140, 64, 150, 96][v];
      const ins = [35, 50, 65, 28, 72, 44][v];
      const base = [35, 52, 28, 64, 41, 17][v];
      const [tr, tt, td] = TRIPLES[v];
      const [nr, nt, nd] = TRIPLES[(v + 3) % 6];
      const [cr, cd, ch] = CHORDS[v];
      const r = [6, 8, 5, 9, 7, 10][v];
      const concept = [
        fig(c(
          "q0",
          `El arco AB mide ${arc}°. ¿Qué relación hay entre el ángulo central AOB y el ángulo inscrito APB que abarcan ese arco?`,
          [
            ["Son iguales, porque abarcan el mismo arco", "Abarcan el mismo arco, pero el vértice en la circunferencia hace al inscrito más pequeño."],
            `El inscrito mide la mitad del central: ${arc / 2}° frente a ${arc}°`,
            ["El inscrito mide el doble del central", "Es al revés: el central es el doble del inscrito."],
          ],
          1,
          `El central mide lo mismo que el arco, ${arc}°, y el inscrito, la mitad: ${arc} ÷ 2 = ${arc / 2}°.`,
        ), { kind: "circumference", show: "inscribed", arc: `${arc}°`, angle: "?" }),
        fig(c(
          "q0",
          `Una tangente toca en T a una circunferencia de ${r} cm de radio. ¿Qué ángulo forma la tangente con el radio OT?`,
          [
            ["45°", "No hay un ángulo de 45°: la relación no cambia con el tamaño."],
            "90°: el radio al punto de tangencia es perpendicular a la tangente",
            ["Depende de la longitud del radio", "Siempre es recto, sin importar cuánto mida el radio."],
          ],
          1,
          "La tangente toca en un solo punto y es perpendicular al radio que llega a él.",
        ), { kind: "circumference", show: "tangent", radius: `${r} cm`, tangent: "?" }),
        fig(c(
          "q0",
          `En una circunferencia de ${r} cm de radio, ¿cuál es la cuerda más larga que se puede trazar?`,
          [
            [`El radio, de ${r} cm`, "El radio llega al centro, pero no une dos puntos de la circunferencia."],
            [`Una tangente, que no tiene límite`, "Una tangente no es una cuerda: toca la circunferencia en un solo punto."],
            `El diámetro, de ${2 * r} cm`,
          ],
          2,
          `La cuerda que pasa por el centro es la más larga: 2 × ${r} = ${2 * r} cm.`,
        ), { kind: "circumference", show: "chord", radius: `${r} cm`, chord: "?" }),
      ][v % 3];
      return [
        concept,
        fig(n(
          "q1",
          `El arco AB de una circunferencia mide ${arc}°. ¿Cuánto mide el ángulo inscrito APB que lo abarca?`,
          arc / 2,
          [`El ángulo inscrito mide la mitad del arco que abarca.`, `${arc} ÷ 2 = ${arc / 2}°.`],
          ["Relaciona el ángulo inscrito con su arco.", "El inscrito es la mitad del arco.", `Divide ${arc} entre 2.`],
          { unit: "°", errors: [{ value: arc, feedback: "Ese es el ángulo central, que mide lo mismo que el arco; el inscrito es la mitad." }, { value: arc * 2, feedback: "Duplicaste el arco; el ángulo inscrito es la mitad." }] },
        ), { kind: "circumference", show: "inscribed", arc: `${arc}°`, angle: "?" }),
        fig(n(
          "q2",
          `Un ángulo inscrito mide ${ins}°. Para hallar el ángulo central que abarca el mismo arco, primero necesitas la medida del arco. ¿Cuánto mide el arco?`,
          2 * ins,
          [`El ángulo inscrito mide la mitad del arco.`, `Arco = 2 × ${ins} = ${2 * ins}°.`],
          ["El inscrito es la mitad del arco.", "Entonces el arco es el doble del inscrito.", `Multiplica ${ins} por 2.`],
          { step: true, unit: "°", errors: [{ value: ins, feedback: "Ese es el ángulo inscrito; el arco es el doble." }] },
        ), { kind: "circumference", show: "inscribed", arc: "?", angle: `${ins}°` }),
        n(
          "q3",
          `AB es un diámetro de una circunferencia y P es otro punto de ella. En el triángulo APB, el ángulo en A mide ${base}°. ¿Cuánto mide el ángulo en B?`,
          90 - base,
          [`El ángulo en P abarca el diámetro, una media vuelta de 180°, así que mide 180 ÷ 2 = 90°.`, `Los tres ángulos suman 180° → 180 − 90 − ${base} = ${90 - base}°.`],
          ["Un ángulo inscrito que abarca un diámetro es recto.", `Entre A y B suman ${90} grados, porque P mide 90°.`, `Resta ${base} de 90.`],
          { unit: "°", errors: [{ value: 180 - base, feedback: "Olvidaste el ángulo en P, que mide 90°." }] },
        ),
        fig(c(
          "q4",
          `PT es tangente en T a una circunferencia de ${tr} cm de radio, y OP mide ${td} cm. Alguien calcula PT = ${td} − ${tr} = ${td - tr} cm. ¿Qué error cometió?`,
          [
            ["Ninguno: la tangente es la diferencia entre OP y el radio", "Una resta funciona en una recta, pero OT y PT no están alineados."],
            `Restó las medidas, pero OTP es rectángulo en T: PT² = ${td}² − ${tr}² = ${td * td - tr * tr}, así que PT = ${tt} cm`,
            ["Debió sumar OP y el radio", "La tangente es un cateto: es menor que OP, no mayor."],
          ],
          1,
          "El radio OT y la tangente PT forman un ángulo recto, así que se usa el teorema de Pitágoras, no una resta.",
        ), { kind: "circumference", show: "tangent", radius: `${tr} cm`, distance: `${td} cm`, tangent: "?" }),
        fig(n(
          "q5",
          `Desde un punto P situado a ${nd} cm del centro de una circunferencia de ${nr} cm de radio se traza una tangente PT. ¿Cuánto mide PT?`,
          nt,
          [`OT es perpendicular a PT, así que OTP es rectángulo en T. PT² = ${nd}² − ${nr}² = ${nd * nd} − ${nr * nr} = ${nt * nt}.`, `PT es la raíz cuadrada de ${nt * nt}, es decir, ${nt} cm.`],
          ["El radio y la tangente forman un ángulo recto.", `Usa Pitágoras con hipotenusa ${nd}.`, `Resta ${nr * nr} de ${nd * nd} y saca la raíz.`],
          { intent: "transfer", unit: "cm", errors: [{ value: nd - nr, feedback: "Restaste las medidas; hay que usar Pitágoras con los cuadrados." }] },
        ), { kind: "circumference", show: "tangent", radius: `${nr} cm`, distance: `${nd} cm`, tangent: "?" }),
        fig(n(
          "q6",
          `Una cuerda está a ${cd} cm del centro de una circunferencia de ${cr} cm de radio. ¿Cuánto mide la cuerda?`,
          2 * ch,
          [`La perpendicular del centro divide la cuerda en dos mitades. (mitad)² = ${cr}² − ${cd}² = ${cr * cr} − ${cd * cd} = ${ch * ch}, así que la mitad mide ${ch} cm.`, `Cuerda = 2 × ${ch} = ${2 * ch} cm.`],
          ["El radio, la distancia y la mitad de la cuerda forman un triángulo rectángulo.", `Pitágoras con hipotenusa ${cr}.`, "No olvides duplicar la mitad."],
          { intent: "transfer", unit: "cm", errors: [{ value: ch, feedback: "Esa es la mitad de la cuerda; falta duplicarla." }, { value: cr - cd, feedback: "Restaste las medidas; hay que usar Pitágoras con los cuadrados." }] },
        ), { kind: "circumference", show: "chord", radius: `${cr} cm`, distance: `${cd} cm`, chord: "?" }),
      ];
    },
    outcome: "Puedes relacionar ángulo central, ángulo inscrito y arco, y usar la tangente y la cuerda para hallar medidas con el teorema de Pitágoras.",
    commonErrors: [
      "Creer que el ángulo inscrito mide lo mismo que el arco, en lugar de la mitad.",
      "Restar las medidas en lugar de usar Pitágoras con la tangente o con la mitad de la cuerda.",
      "Dar la mitad de la cuerda como si fuera la cuerda entera.",
      "Confundir circunferencia (la línea) con círculo (la superficie), o radio con diámetro.",
    ],
    application: fig(n(
      "aplicacion",
      "Una pista circular tiene 20 m de radio. Un atleta recorre un arco cuyo ángulo central mide 90°. ¿Cuántos metros recorre? Usa π ≈ 3,14.",
      31.4,
      ["Un arco de 90° es 90 ÷ 360 = 1/4 de la vuelta.", "Longitud → 90 ÷ 360 × 2 × 3,14 × 20 = 31,4 m."],
      ["El arco es una fracción de la circunferencia entera.", "La circunferencia mide 2 × 3,14 × 20 = 125,6 m.", "Toma la cuarta parte."],
      { intent: "transfer", unit: "m" },
    ), { kind: "circumference", show: "central", angle: "90°", radius: "20 m" }),
  }),
];
