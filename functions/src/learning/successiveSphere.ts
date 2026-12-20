import { errorFollowup } from "./errorFollowup";
import { defineLesson } from "./defineLesson";
import { choice as c, example as ex, numeric as n } from "./questions";
import { dec } from "./topicHelpers";
import { fig } from "./figures";
import type { Lesson } from "./types";

/** Porcentajes sucesivos y superficie de la esfera. */

/** Factor de un cambio porcentual (+20 → 1,2; −10 → 0,9) sin error de coma flotante. */
const factor = (change: number) => (100 + change) / 100;
const word = (change: number) => (change > 0 ? "sube" : "baja");
/** Cómo se obtiene el factor: «1 + 20/100» o «1 − 10/100». */
const factorExpr = (change: number) => (change > 0 ? `1 + ${change}/100` : `1 − ${-change}/100`);
const r2 = (x: number) => Math.round(x * 100) / 100;

/** [precio inicial, primer cambio %, segundo cambio %] (negativo = baja). */
const CHANGES: [number, number, number][] = [
  [200, 20, -10],
  [500, -20, -10],
  [150, 10, 20],
  [800, -25, 10],
  [400, 30, -20],
  [250, -40, -20],
];

export const SUCCESSIVE_LESSONS: Lesson[] = [
  defineLesson({
    id: "porcentajes-sucesivos",
    unitId: "proporcionalidad",
    title: "Aumentos y descuentos sucesivos",
    objective:
      "Calcular el resultado de varios aumentos o descuentos seguidos con factores multiplicativos, hallar el descuento o aumento único equivalente y resolver el problema inverso.",
    purpose:
      "Las tiendas encadenan ofertas: un descuento de temporada y otro por pagar con tarjeta. Saber que no se suman, sino que se multiplican, evita pagar más de lo que se cree ahorrar.",
    prerequisites: ["porcentajes-aplicados"],
    legacyModuleIds: [],
    visual: "successive",
    vocabulary: [
      { term: "Factor multiplicativo", meaning: "Número por el que se multiplica el precio: 1 + p/100 en un aumento y 1 − p/100 en un descuento." },
      { term: "Cambios sucesivos", meaning: "Cambios que se aplican uno tras otro; cada uno se calcula sobre el resultado del anterior." },
      { term: "Descuento único equivalente", meaning: "Un solo descuento que deja el mismo precio final que varios descuentos seguidos." },
    ],
    sections: [
      {
        title: "Cada cambio es un factor",
        paragraphs: [
          "Un aumento de 20% deja el 120% del precio, que es multiplicar por 1,2. Un descuento de 10% deja el 90%, que es multiplicar por 0,9.",
          "Así no hace falta calcular el cambio y luego sumarlo o restarlo: un solo producto da el precio nuevo.",
        ],
        formula: "aumento de p% → × (1 + p/100);  descuento de p% → × (1 − p/100)",
      },
      {
        title: "Cambios sucesivos: se multiplican los factores",
        paragraphs: [
          "El segundo cambio se calcula sobre el precio que dejó el primero, no sobre el precio original. Por eso los porcentajes no se suman.",
          "Un artículo de 300 soles que sube 20% y baja 20% queda en 300 × 1,2 × 0,8 = 288 soles: no vuelve a 300, porque el 20% de bajada se calcula sobre un precio mayor.",
        ],
        formula: "precio final = precio inicial × factor 1 × factor 2",
      },
      {
        title: "Cambio único equivalente y problema inverso",
        paragraphs: [
          "El producto de los factores indica el cambio total. Si el producto es 0,72, se paga el 72% del precio y el descuento único equivalente es 100% − 72% = 28%.",
          "Para hallar el precio inicial, divide el precio final entre el producto de los factores.",
        ],
        formula: "descuento único = 100 − (factor total × 100);  inicial = final ÷ factor total",
      },
    ],
    examples: [
      ex(
        "Un abrigo cuesta 300 soles. Su precio sube 20% y después baja 20%. ¿Cuánto cuesta al final?",
        [
          ["1 + 20/100 = 1,2 y 1 − 20/100 = 0,8", "Cada cambio se convierte en un factor: el aumento deja el 120% y la baja deja el 80%."],
          ["300 × 1,2 × 0,8 = 288", "Se multiplican el precio y los dos factores, en ese orden o en cualquier otro."],
          ["288 ÷ 300 = 0,96", "Comprobación: queda el 96% del precio original, un 4% menos, no el mismo precio."],
        ],
        "El abrigo cuesta 288 soles. El 20% de bajada se calcula sobre 360, no sobre 300.",
      ),
      ex(
        "Se aplican dos descuentos de 10% seguidos. ¿Qué descuento único equivale a los dos?",
        [
          ["1 − 10/100 = 0,9", "Cada descuento deja el 90% del precio."],
          ["0,9 × 0,9 = 0,81", "Los dos factores se multiplican: queda el 81% del precio."],
          ["100 − 81 = 19", "Lo que se descuenta en total es lo que falta para llegar al 100%."],
        ],
        "Dos descuentos de 10% equivalen a un descuento único de 19%, no de 20%.",
      ),
    ],
    diagnostic: [
      n("d-1", "¿Cuánto es 20% de 150?", 30, ["El 20% es 20/100 = 0,2 de la cantidad.", "0,2 × 150 = 30."], ["Convierte 20% en decimal.", "20% = 0,2.", "Multiplica 0,2 por 150."]),
      n("d-2", "Un precio de 80 soles baja 25%. ¿Cuánto se paga?", 60, ["Se paga el 75% del precio, porque 100% − 25% = 75%.", "0,75 × 80 = 60 soles."], ["Se paga lo que queda después de bajar 25%.", "Queda el 75%.", "Calcula 0,75 × 80."], { unit: "soles" }),
      c("d-3", "¿Por qué número se multiplica un precio para aumentarlo 15%?", ["0,15", "1,15", "15"], 1, "Un aumento de 15% deja el 115% del precio: 1 + 15/100 = 1,15."),
    ],
    practiceCorrection: errorFollowup(
      "Un artículo de 100 soles sube 50% y luego baja 50%. ¿Cuánto cuesta al final, en soles?",
      75,
      "El segundo 50% se calcula sobre el precio ya aumentado, no sobre el original.",
      "100 × 1,5 × 0,5 = 75 soles.",
    ),
    questions(v) {
      const [P, a, b] = CHANGES[v];
      const [f1, f2] = [factor(a), factor(b)];
      const mid = (P * (100 + a)) / 100;
      const final = (P * (100 + a) * (100 + b)) / 10000;
      const [qa, qb] = [CHANGES[(v + 3) % 6][1], CHANGES[(v + 3) % 6][2]];
      const total = ((100 + qa) * (100 + qb)) / 10000;
      const [d1, d2] = [[10, 20], [20, 25], [30, 10], [50, 20], [25, 40], [15, 20]][v];
      const prod = ((100 - d1) * (100 - d2)) / 10000;
      const single = 100 - prod * 100;
      const p4 = [20, 10, 25, 30, 40, 35][v];
      const left = 100 - (p4 * p4) / 100;
      const drop = (p4 * p4) / 100;
      const [P5, a5, b5] = [[2000, 20, 10], [1500, 10, 20], [800, 25, 20], [1200, 30, 10], [600, 50, 10], [2500, 40, 20]][v];
      const first5 = (P5 * (100 - a5)) / 100;
      const final5 = (P5 * (100 - a5) * (100 - b5)) / 10000;
      const [P6, a6, b6] = [[400, 20, -10], [500, -20, -10], [250, 10, 20], [600, -25, 20], [300, 50, -20], [1000, -10, -10]][v];
      const t6 = ((100 + a6) * (100 + b6)) / 10000;
      const final6 = P6 * t6;
      const concept = [
        c(
          "q0",
          `El precio de un artículo sube ${p4}% y después baja ${p4}%. ¿Vuelve a ser el precio original?`,
          [
            [`Sí, porque +${p4}% y −${p4}% se anulan`, "No se anulan: cada porcentaje se calcula sobre una cantidad distinta."],
            "No, porque la baja se calcula sobre el precio ya aumentado, que es mayor que el original",
            ["Sí, pero solo si el precio es un número redondo", "No depende del precio: siempre queda un poco por debajo del original."],
          ],
          1,
          `La baja de ${p4}% se calcula sobre un precio mayor que el inicial, así que quita más de lo que se había aumentado.`,
        ),
        c(
          "q0",
          `¿Por qué número se multiplica un precio al aplicarle un descuento de ${d1}%?`,
          [
            [dec(d1 / 100), "Ese número es el descuento, no lo que queda del precio."],
            `${dec(factor(-d1))}, porque queda el ${100 - d1}% del precio`,
            [dec(factor(d1)), "Ese factor corresponde a un aumento, no a un descuento."],
          ],
          1,
          `Un descuento de ${d1}% deja el ${100 - d1}% del precio: 1 − ${d1}/100 = ${dec(factor(-d1))}.`,
        ),
        c(
          "q0",
          `Se aplican dos descuentos seguidos, de ${d1}% y de ${d2}%. ¿Equivalen a un descuento único de ${d1 + d2}%?`,
          [
            ["Sí, porque los porcentajes se suman", "Solo se sumarían si los dos se calcularan sobre el precio original."],
            `No: el segundo se aplica al precio ya rebajado, así que el descuento único es menor que ${d1 + d2}%`,
            ["No: el descuento único es mayor que la suma", "Es al revés: queda menor, porque el segundo descuento recae sobre un precio menor."],
          ],
          1,
          `Los factores se multiplican: ${dec(factor(-d1))} × ${dec(factor(-d2))} = ${dec(prod)}, un descuento de ${dec(single)}%.`,
        ),
      ][v % 3];
      return [
        concept,
        n(
          "q1",
          `Un artículo cuesta ${P} soles. Su precio ${word(a)} ${Math.abs(a)}% y después ${word(b)} ${Math.abs(b)}%. ¿Cuál es el precio final?`,
          final,
          [`Factores → ${factorExpr(a)} = ${dec(f1)} y ${factorExpr(b)} = ${dec(f2)}.`, `${P} × ${dec(f1)} = ${dec(mid)}; luego ${dec(mid)} × ${dec(f2)} = ${dec(final)} soles.`],
          ["Convierte cada cambio en un factor.", `Multiplica ${P} por ${dec(f1)} y el resultado por ${dec(f2)}.`, "El segundo cambio se calcula sobre el primer resultado."],
          { unit: "soles", errors: [{ value: r2(P * (1 + (a + b) / 100)), feedback: "Sumaste los porcentajes; el segundo cambio se calcula sobre el precio ya modificado." }, { value: mid, feedback: "Ese es el precio después del primer cambio; falta aplicar el segundo." }] },
        ),
        n(
          "q2",
          `El precio de un artículo ${word(qa)} ${Math.abs(qa)}% y luego ${word(qb)} ${Math.abs(qb)}%. Para hallar el precio final basta multiplicar el precio inicial por un solo número. ¿Cuál es?`,
          total,
          [`Factores → ${dec(factor(qa))} y ${dec(factor(qb))}.`, `Factor total → ${dec(factor(qa))} × ${dec(factor(qb))} = ${dec(total)}.`],
          ["Cada cambio tiene su factor.", "El factor total es el producto de los dos.", `Multiplica ${dec(factor(qa))} por ${dec(factor(qb))}.`],
          { step: true, errors: [{ value: r2(1 + (qa + qb) / 100), feedback: "Sumaste los porcentajes; los factores se multiplican." }] },
        ),
        n(
          "q3",
          `Una tienda hace un descuento de ${d1}% y, sobre el precio ya rebajado, otro de ${d2}%. ¿Qué descuento único equivale a los dos?`,
          single,
          [`Factores → ${dec(factor(-d1))} y ${dec(factor(-d2))}; juntos → ${dec(factor(-d1))} × ${dec(factor(-d2))} = ${dec(prod)}.`, `Se paga el ${dec(prod * 100)}% del precio, así que el descuento único es 100 − ${dec(prod * 100)} = ${dec(single)}%.`],
          ["Multiplica los dos factores de descuento.", "El producto es lo que se paga.", "Réstalo de 100 para hallar lo que se descuenta."],
          { unit: "%", errors: [{ value: d1 + d2, feedback: "Sumaste los descuentos; el segundo se aplica al precio ya rebajado." }, { value: prod * 100, feedback: "Ese es el porcentaje que se paga, no el que se descuenta." }] },
        ),
        c(
          "q4",
          `El precio de un artículo sube ${p4}% y después baja ${p4}%. Alguien dice que el precio vuelve a ser el original. ¿Qué error cometió?`,
          [
            ["Ninguno: un aumento y una baja iguales se anulan", "Se anularían solo si se calcularan sobre la misma cantidad."],
            `Olvidó que la baja se calcula sobre el precio ya aumentado: queda el ${dec(left)}% del original, un ${dec(drop)}% menos`,
            [`Debió sumar los porcentajes: ${2 * p4}%`, "Los porcentajes sucesivos no se suman; se multiplican los factores."],
          ],
          1,
          `Los factores son ${dec(factor(p4))} y ${dec(factor(-p4))}; su producto es ${dec(factor(p4) * factor(-p4))}, menor que 1.`,
        ),
        n(
          "q5",
          `Una laptop cuesta ${P5} soles. Tiene ${a5}% de descuento y, por pagar con tarjeta, ${b5}% más sobre el precio ya rebajado. ¿Cuánto se paga?`,
          final5,
          [`Factores → ${dec(factor(-a5))} y ${dec(factor(-b5))}. Con el primero → ${P5} × ${dec(factor(-a5))} = ${dec(first5)} soles.`, `Con el segundo → ${dec(first5)} × ${dec(factor(-b5))} = ${dec(final5)} soles.`],
          ["Cada descuento es un factor.", `Multiplica ${P5} por ${dec(factor(-a5))} y luego por ${dec(factor(-b5))}.`, "El segundo descuento recae sobre el precio ya rebajado."],
          { intent: "transfer", unit: "soles", errors: [{ value: r2(P5 * (1 - (a5 + b5) / 100)), feedback: "Sumaste los descuentos; el segundo se calcula sobre el precio ya rebajado." }] },
        ),
        n(
          "q6",
          `Un artículo ${word(a6)} ${Math.abs(a6)}% y luego ${word(b6)} ${Math.abs(b6)}%. Ahora cuesta ${final6} soles. ¿Cuánto costaba al principio?`,
          P6,
          [`Factor total → ${dec(factor(a6))} × ${dec(factor(b6))} = ${dec(t6)}.`, `Precio inicial → ${final6} ÷ ${dec(t6)} = ${P6} soles.`],
          ["El precio final es el inicial por el factor total.", "Calcula el factor total.", "Divide el precio final entre ese factor."],
          { intent: "transfer", unit: "soles", errors: [{ value: r2(final6 / (1 + (a6 + b6) / 100)), feedback: "Sumaste los porcentajes; hay que multiplicar los factores." }, { value: r2(final6 * t6), feedback: "Multiplicaste en lugar de dividir: el precio final ya incluye los cambios." }] },
        ),
      ];
    },
    outcome: "Puedes calcular precios tras cambios sucesivos con factores, hallar el descuento único equivalente y recuperar el precio inicial.",
    commonErrors: [
      "Sumar los porcentajes de cambios sucesivos en lugar de multiplicar los factores.",
      "Calcular el segundo cambio sobre el precio original y no sobre el nuevo.",
      "Creer que un aumento y un descuento iguales se anulan.",
      "En el problema inverso, aplicar los porcentajes al precio final en lugar de dividir entre el factor total.",
    ],
    application: n(
      "aplicacion",
      "Un televisor tiene 30% de descuento y, con un cupón, 20% más sobre el precio ya rebajado. ¿Qué descuento único, en porcentaje, equivale a los dos?",
      44,
      ["Factores → 0,7 y 0,8; juntos → 0,7 × 0,8 = 0,56.", "Se paga el 56% del precio, así que el descuento único es 100 − 56 = 44%."],
      ["Cada descuento es un factor.", "Multiplica 0,7 por 0,8.", "Réstalo de 100."],
      { intent: "transfer", unit: "%" },
    ),
  }),
];

// ── Superficie de la esfera ───────────────────────────────────────────
const PI = 3.14;

export const SPHERE_LESSONS: Lesson[] = [
  defineLesson({
    id: "area-esfera",
    unitId: "geometria",
    title: "Área de la superficie de la esfera",
    objective:
      "Calcular el área de la superficie de una esfera y de una media esfera con A = 4πr², explicar por qué equivale a cuatro círculos máximos y despejar el radio.",
    purpose:
      "Para pintar un tanque esférico, forrar un balón o techar una cúpula hace falta la superficie curva. Su fórmula permite calcular cuánta pintura o material se necesita.",
    prerequisites: ["area-superficie", "circulo"],
    legacyModuleIds: [],
    visual: "sphere",
    vocabulary: [
      { term: "Esfera", meaning: "Cuerpo cuyos puntos están todos a la misma distancia, el radio, del centro." },
      { term: "Círculo máximo", meaning: "Círculo que se obtiene al cortar la esfera por su centro; tiene el mismo radio que la esfera." },
      { term: "Media esfera", meaning: "Mitad de una esfera: su superficie curva es la mitad de la de la esfera." },
    ],
    sections: [
      {
        title: "Cuatro círculos máximos",
        paragraphs: [
          "La superficie de una esfera de radio r mide 4πr²: cuatro veces el área de su círculo máximo.",
          "Círculo máximo: el que se obtiene al cortar la esfera por su centro. Tiene el mismo radio que la esfera y su área es πr².",
          "Por qué cuatro: Arquímedes demostró que la superficie de la esfera es exactamente cuatro veces el área de ese círculo.",
          "Ejemplo corto: con r = 5 cm y π ≈ 3,14, la superficie mide 4 × 3,14 × 25 = 314 cm².",
        ],
        formula: "A(esfera) = 4 × π × r²",
        figures: [
          {
            figure: { kind: "solid", shape: "sphere", radius: "5 cm" },
            caption: "Esfera de radio 5 cm: 4 × 3,14 × 25 = 314 cm².",
          },
          {
            figure: { kind: "circle", radius: "5 cm" },
            caption: "Su círculo máximo: 3,14 × 25 = 78,5 cm². Cuatro de ellos suman 314 cm².",
          },
        ],
      },
      {
        title: "La esfera dentro de un cilindro",
        paragraphs: [
          "La superficie de la esfera es igual al área lateral del cilindro que la envuelve.",
          "Ese cilindro tiene radio r y altura 2r: su área lateral es 2πr × 2r = 4πr², la misma que la de la esfera.",
          "Como el radio está al cuadrado, duplicar el radio multiplica la superficie por 4, no por 2.",
        ],
        formula: "cilindro que la envuelve → 2 × π × r × 2r = 4 × π × r²",
        figures: [
          {
            figure: { kind: "solid", shape: "cylinder", radius: "5 cm", height: "10 cm" },
            caption: "Cilindro que envuelve la esfera de radio 5 cm: 2 × 3,14 × 5 × 10 = 314 cm² de área lateral.",
          },
          {
            figure: { kind: "solid", shape: "sphere", radius: "10 cm" },
            caption: "Radio doble (10 cm): 4 × 3,14 × 100 = 1256 cm², cuatro veces más.",
          },
        ],
      },
      {
        title: "Media esfera y radio desconocido",
        paragraphs: [
          "La fórmula 4πr² también sirve para media esfera y para hallar el radio.",
          "Media esfera: la parte curva es la mitad, 2πr². Si se incluye la base circular, se suma πr² y el total es 3πr².",
          "Radio desconocido: se divide la superficie entre 4π y se saca la raíz cuadrada del resultado.",
        ],
        formula: "media esfera (parte curva) → A = 2 × π × r²;  radio → r² = A ÷ (4 × π)",
      },
    ],
    examples: [
      ex(
        "Un balón tiene 12 cm de radio. ¿Cuánto cuero se necesita para forrarlo? Usa π ≈ 3,14.",
        [
          ["12² = 144", "El radio se eleva al cuadrado, no se multiplica por 2."],
          ["4 × 3,14 × 144 = 1808,64", "La superficie de la esfera es 4πr²."],
          ["1808,64 cm²", "Comprobación → es cuatro veces el círculo máximo: 3,14 × 144 = 452,16 y 4 × 452,16 = 1808,64."],
        ],
        "Se necesitan unos 1808,64 cm² de cuero.",
        { kind: "solid", shape: "sphere", radius: "12 cm" },
      ),
      ex(
        "Una esfera tiene una superficie de 452,16 cm². ¿Cuánto mide su radio? Usa π ≈ 3,14.",
        [
          ["4 × 3,14 = 12,56", "La fórmula 4πr² tiene como factor fijo 4π."],
          ["452,16 ÷ 12,56 = 36", "Dividir entre 4π deja r² solo."],
          ["r = 6 cm", "La raíz cuadrada de 36 es 6, porque 6 × 6 = 36."],
        ],
        "El radio mide 6 cm.",
        { kind: "solid", shape: "sphere", radius: "?" },
      ),
    ],
    diagnostic: [
      n("d-1", "¿Cuál es el área de un círculo de radio 10 cm? Usa π ≈ 3,14.", 314, ["El área del círculo es π por el radio al cuadrado.", "3,14 × 10² = 3,14 × 100 = 314 cm²."], ["Usa A = π × r².", "10² = 100.", "Multiplica 3,14 × 100."], { unit: "cm²" }),
      n("d-2", "¿Cuánto es 5²?", 25, ["Elevar al cuadrado es multiplicar el número por sí mismo.", "5 × 5 = 25."], ["Multiplica 5 por 5.", "5 × 5.", "Es 25."]),
      c("d-3", "El área de la superficie de un cuerpo se mide en…", ["Unidades lineales, como cm", "Unidades cuadradas, como cm²", "Unidades cúbicas, como cm³"], 1, "La superficie es un área, así que se mide en unidades cuadradas."),
    ],
    practiceCorrection: errorFollowup(
      "Una esfera tiene 4 cm de radio. ¿Cuál es su superficie, en centímetros cuadrados? Usa π ≈ 3,14 y la fórmula 4πr².",
      200.96,
      "El radio se eleva al cuadrado antes de multiplicar por 4π; no se multiplica por 4 ni por 2.",
      "4 × 3,14 × 4² = 4 × 3,14 × 16 = 200,96 centímetros cuadrados.",
    ),
    questions(v) {
      const r1 = [5, 10, 3, 6, 4, 8][v];
      const A1 = r2(4 * PI * r1 * r1);
      const r2s = [4, 6, 5, 3, 10, 7][v];
      const circle2 = r2(PI * r2s * r2s);
      const d3 = [12, 16, 10, 20, 14, 8][v];
      const r3 = d3 / 2;
      const A3 = r2(4 * PI * r3 * r3);
      const r4 = [5, 4, 6, 3, 8, 10][v];
      const A4 = r2(4 * PI * r4 * r4);
      const r5 = [5, 10, 4, 6, 8, 3][v];
      const A5 = r2(2 * PI * r5 * r5);
      const r6 = [5, 10, 3, 6, 2, 7][v];
      const A6 = r2(4 * PI * r6 * r6);
      const concept = [
        fig(c(
          "q0",
          `Una esfera tiene ${r1} cm de radio. ¿Cuántas veces el área de su círculo máximo es la superficie de la esfera?`,
          [
            ["2 veces", "Es más: la superficie de una esfera no es el doble del círculo máximo."],
            ["3 veces", "Eso corresponde a la media esfera con su base, no a la esfera completa."],
            "4 veces: A = 4πr²",
          ],
          2,
          `El círculo máximo mide πr² y la esfera, 4πr²: cuatro veces más.`,
        ), { kind: "solid", shape: "sphere", radius: `${r1} cm` }),
        fig(c(
          "q0",
          `Una esfera tiene ${r2s} cm de radio. Si se duplica el radio a ${2 * r2s} cm, ¿cómo cambia su superficie?`,
          [
            ["Se duplica", "El radio está al cuadrado en la fórmula, así que el efecto es mayor que duplicar."],
            "Se multiplica por 4, porque el radio está al cuadrado",
            ["Se multiplica por 8", "El factor 8 corresponde al volumen, que usa el radio al cubo."],
          ],
          1,
          `4π(2r)² = 4π · 4r² = 4 × (4πr²): la superficie queda multiplicada por 4.`,
        ), { kind: "solid", shape: "sphere", radius: `${r2s} cm` }),
        fig(c(
          "q0",
          `Una esfera de ${r1} cm de radio se encaja justo en un cilindro de ${r1} cm de radio y ${2 * r1} cm de altura. ¿Qué se puede decir de la superficie de la esfera y del área lateral del cilindro?`,
          [
            ["La esfera tiene más superficie, porque es redonda", "Ser redonda no da más superficie: las dos áreas se calculan y resultan iguales."],
            ["El cilindro tiene más, porque además tiene tapas", "Las tapas no cuentan en el área lateral, que es lo que se compara."],
            "Son iguales: las dos valen 4πr²",
          ],
          2,
          `El área lateral del cilindro es 2πr × 2r = 4πr², igual que la superficie de la esfera.`,
        ), { kind: "solid", shape: "cylinder", radius: `${r1} cm`, height: `${2 * r1} cm` }),
      ][v % 3];
      return [
        concept,
        fig(n(
          "q1",
          `Una esfera tiene ${r1} cm de radio. ¿Cuál es su superficie? Usa π ≈ 3,14.`,
          A1,
          [`Radio al cuadrado → ${r1}² = ${r1 * r1}.`, `A = 4 × 3,14 × ${r1 * r1} = ${dec(A1)} cm².`],
          ["Usa A = 4 × π × r².", `Calcula ${r1}² primero.`, `Multiplica ${r1 * r1} por 4 y por 3,14.`],
          { unit: "cm²", errors: [{ value: r2(PI * r1 * r1), feedback: "Ese es el área del círculo máximo; la esfera tiene cuatro veces esa superficie." }, { value: r2(4 * PI * r1), feedback: "Falta elevar el radio al cuadrado." }] },
        ), { kind: "solid", shape: "sphere", radius: `${r1} cm` }),
        fig(n(
          "q2",
          `Para hallar la superficie de una esfera de ${r2s} cm de radio, primero se calcula el área de su círculo máximo. ¿Cuánto mide? Usa π ≈ 3,14.`,
          circle2,
          [`El círculo máximo tiene el mismo radio que la esfera: ${r2s} cm.`, `Área → 3,14 × ${r2s}² = 3,14 × ${r2s * r2s} = ${dec(circle2)} cm². La esfera tendrá cuatro veces ese valor.`],
          ["El círculo máximo tiene el radio de la esfera.", "Usa A = π × r².", `Calcula 3,14 × ${r2s * r2s}.`],
          { step: true, unit: "cm²", errors: [{ value: r2(4 * circle2), feedback: "Ese ya es el área de la esfera; este paso pedía solo el círculo máximo." }] },
        ), { kind: "solid", shape: "sphere", radius: `${r2s} cm` }),
        n(
          "q3",
          `Una pelota tiene ${d3} cm de diámetro. ¿Cuál es su superficie? Usa π ≈ 3,14.`,
          A3,
          [`Radio → ${d3} ÷ 2 = ${r3} cm, porque la fórmula usa el radio.`, `A = 4 × 3,14 × ${r3}² = 4 × 3,14 × ${r3 * r3} = ${dec(A3)} cm².`],
          ["La fórmula necesita el radio, no el diámetro.", `El radio es la mitad de ${d3}.`, "Aplica 4 × π × r²."],
          { unit: "cm²", errors: [{ value: r2(4 * PI * d3 * d3), feedback: "Usaste el diámetro como radio; el radio es la mitad." }] },
        ),
        fig(c(
          "q4",
          `Alguien calcula la superficie de una esfera de ${r4} cm de radio como 4 × 3,14 × ${r4} = ${dec(r2(4 * PI * r4))} cm². ¿Qué error cometió?`,
          [
            ["Ninguno: la superficie es 4 × π × r", "Esa expresión no tiene unidades de área: el radio debe ir al cuadrado."],
            `Olvidó elevar el radio al cuadrado: es 4 × 3,14 × ${r4}² = ${dec(A4)} cm²`,
            ["Usó 4 en lugar de 2", "El 4 es correcto: la esfera equivale a cuatro círculos máximos."],
          ],
          1,
          "Un área necesita dos dimensiones: el radio va al cuadrado, r² = r × r.",
        ), { kind: "solid", shape: "sphere", radius: `${r4} cm` }),
        n(
          "q5",
          `Una cúpula tiene forma de media esfera de ${r5} m de radio. ¿Cuántos metros cuadrados hay que pintar en su parte curva? Usa π ≈ 3,14.`,
          A5,
          [`La parte curva de una media esfera es la mitad de 4πr², es decir, 2πr².`, `A = 2 × 3,14 × ${r5}² = 2 × 3,14 × ${r5 * r5} = ${dec(A5)} m².`],
          ["La media esfera tiene la mitad de la superficie de la esfera.", "Usa 2 × π × r².", `Calcula 2 × 3,14 × ${r5 * r5}.`],
          { intent: "transfer", unit: "m²", errors: [{ value: r2(4 * PI * r5 * r5), feedback: "Ese es el área de la esfera completa; la cúpula es solo la mitad." }, { value: r2(3 * PI * r5 * r5), feedback: "Incluiste la base circular; se pide solo la parte curva." }] },
        ),
        fig(n(
          "q6",
          `La superficie de una esfera es ${dec(A6)} cm². ¿Cuánto mide su radio? Usa π ≈ 3,14.`,
          r6,
          [`4 × 3,14 = 12,56. Radio al cuadrado → ${dec(A6)} ÷ 12,56 = ${r6 * r6}.`, `El radio es la raíz cuadrada de ${r6 * r6}, es decir, ${r6} cm.`],
          ["Despeja r² dividiendo entre 4 × 3,14.", `Calcula ${dec(A6)} ÷ 12,56.`, "Saca la raíz cuadrada."],
          { intent: "transfer", unit: "cm", errors: [{ value: r6 * r6, feedback: "Ese es el radio al cuadrado; falta sacar la raíz cuadrada." }] },
        ), { kind: "solid", shape: "sphere", radius: "?" }),
      ];
    },
    outcome: "Puedes calcular la superficie de una esfera y de una media esfera, y hallar el radio a partir de ella.",
    commonErrors: [
      "No elevar el radio al cuadrado, o usar el diámetro como si fuera el radio.",
      "Confundir la superficie, 4πr², con el volumen, que usa el radio al cubo.",
      "Dar la superficie de la esfera completa cuando solo se pide la mitad curva.",
      "Dar el radio al cuadrado como respuesta sin sacar la raíz cuadrada.",
    ],
    application: n(
      "aplicacion",
      "Un tanque esférico de 3 m de radio se pinta por fuera. Cada litro de pintura rinde 2 m². ¿Cuántos litros hacen falta? Usa π ≈ 3,14.",
      56.52,
      ["Superficie → 4 × 3,14 × 3² = 4 × 3,14 × 9 = 113,04 m².", "Litros → 113,04 ÷ 2 = 56,52 L."],
      ["Calcula primero la superficie del tanque.", "Usa 4 × π × r² con r = 3.", "Divide el área entre lo que rinde un litro."],
      { intent: "transfer", unit: "L" },
    ),
  }),
];
