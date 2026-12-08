"use client";

import { useState } from "react";
import { MathText } from "@/components/MathText";
import { Challenge, num, Slider, Toggle } from "./GraphVisuals";

/**
 * Modelos de las clases de divisibilidad y primos (criba), números romanos,
 * tablas y gráficos de frecuencias, superficie de cuerpos, sistema métrico y
 * factorización (trinomios). Se cargan aparte: solo los usan esas clases.
 */

const smallestFactor = (n: number) => {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
  return n;
};
const isPrime = (n: number) => n > 1 && smallestFactor(n) === n;
function factorize(n: number): number[] {
  const out: number[] = [];
  let rest = n;
  while (rest > 1) {
    const p = smallestFactor(rest);
    out.push(p);
    rest /= p;
  }
  return out;
}

const SIEVE_PRIMES = [2, 3, 5, 7];

/** Criba de Eratóstenes del 1 al 100, tachando los múltiplos de 2, 3, 5 y 7. */
export function SieveVisual({ id }: { id: string }) {
  const [used, setUsed] = useState(1);
  const [pick, setPick] = useState(37);
  const active = SIEVE_PRIMES.slice(0, used);
  const crossed = (n: number) => n > 1 && active.some((p) => n !== p && n % p === 0);
  const left = Array.from({ length: 99 }, (_, i) => i + 2).filter((n) => !crossed(n)).length;
  const factors = factorize(pick);
  return (
    <>
      <Slider id={`${id}-used`} label="Primos cuyos múltiplos se tachan (2, 3, 5, 7)" value={used} min={0} max={4} onChange={setUsed} />
      <div role="img" aria-label={`Números del 1 al 100. ${used === 0 ? "Todavía no se tachó nada." : `Tachados los múltiplos de ${active.join(", ")}.`} Quedan ${left} números sin tachar mayores que 1.`}
        className="grid grid-cols-10 gap-px rounded-lg bg-slate-950 p-1 text-center text-[11px] tabular-nums sm:text-xs">
        {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
          const isActive = active.includes(n);
          return (
            <span key={n} aria-hidden="true"
              className={`rounded py-1 ${n === pick ? "ring-2 ring-amber-300" : ""} ${n === 1 ? "text-slate-600" : isActive ? "bg-cyan-300 font-bold text-slate-950" : crossed(n) ? "text-slate-600 line-through" : "bg-cyan-900/60 text-cyan-50"}`}>
              {n}
            </span>
          );
        })}
      </div>
      <p className="text-sm text-slate-300">
        {used === 4
          ? `Con los múltiplos de 2, 3, 5 y 7 tachados quedan ${left} números: son los primos menores que 100. Basta llegar al 7 porque 11 × 11 = 121 ya pasa de 100.`
          : `Quedan ${left} números sin tachar. Sigue con el siguiente primo para descartar más compuestos.`}
      </p>
      <Slider id={`${id}-pick`} label="Número a examinar" value={pick} min={2} max={100} onChange={setPick} />
      <p className="text-lg font-bold">
        <MathText text={isPrime(pick) ? `${pick} es primo: solo se divide entre 1 y ${pick}` : `${pick} = ${factors.join(" × ")} (compuesto)`} />
      </p>
      <Challenge goals={[
        { text: "Tacha los múltiplos de 2, 3, 5 y 7. ¿Cuántos primos menores que 100 quedan?", met: used === 4 },
        { text: "Encuentra un número impar mayor que 50 que no sea primo.", met: pick > 50 && pick % 2 === 1 && !isPrime(pick), hint: "Prueba con múltiplos de 3 o de 7." },
        { text: "Busca dos primos mayores que 40 que se diferencien en 2.", met: pick > 40 && isPrime(pick) && isPrime(pick + 2), hint: "Elige el menor de los dos." },
      ]} />
    </>
  );
}

const ROMAN: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];
function toRoman(value: number): string {
  let rest = value;
  let out = "";
  for (const [v, s] of ROMAN)
    while (rest >= v) {
      out += s;
      rest -= v;
    }
  return out;
}

/** Un número por órdenes y su escritura romana. */
export function RomanVisual({ id }: { id: string }) {
  const [value, setValue] = useState(1984);
  const parts = [
    { name: "millares", v: Math.floor(value / 1000) * 1000 },
    { name: "centenas", v: Math.floor((value % 1000) / 100) * 100 },
    { name: "decenas", v: Math.floor((value % 100) / 10) * 10 },
    { name: "unidades", v: value % 10 },
  ].filter((p) => p.v > 0);
  const roman = toRoman(value);
  return (
    <>
      <Slider id={`${id}-value`} label="Número" value={value} min={1} max={3999} onChange={setValue} />
      <div role="img" aria-label={`${value} en números romanos es ${roman}.`} className="overflow-x-auto">
        <table className="w-full text-center text-sm tabular-nums">
          <thead>
            <tr className="text-slate-300">
              {parts.map((p) => <th key={p.name} scope="col" className="px-2 py-1 font-semibold">{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr>{parts.map((p) => <td key={p.name} className="px-2 py-1 text-lg">{num(p.v)}</td>)}</tr>
            <tr>{parts.map((p) => <td key={p.name} className="px-2 py-1 text-lg font-bold text-cyan-200">{toRoman(p.v)}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <p className="text-2xl font-bold tracking-wider text-white">{roman}</p>
      <p className="text-sm text-slate-300">
        Nuestro sistema usa {String(value).length} {String(value).length === 1 ? "cifra" : "cifras"} y el romano {roman.length} {roman.length === 1 ? "símbolo" : "símbolos"}: en el romano cada símbolo tiene un valor fijo y hay que sumarlos.
      </p>
      <Challenge goals={[
        { text: "Escribe el año 1999 en números romanos.", met: value === 1999 },
        { text: "Encuentra el número menor que 100 que necesita más símbolos romanos.", met: value === 88, hint: "Busca un número con muchas repeticiones y sin restas." },
        { text: "Consigue un número que use las restas CM, XC y IX a la vez.", met: roman.includes("CM") && roman.includes("XC") && roman.includes("IX") },
      ]} />
    </>
  );
}

const CATEGORIES = ["Fútbol", "Vóley", "Básquet", "Otros"];
const SECTOR_FILLS = ["fill-cyan-400", "fill-amber-300", "fill-fuchsia-400", "fill-emerald-400"];
const BAR_FILLS = ["bg-cyan-400", "bg-amber-300", "bg-fuchsia-400", "bg-emerald-400"];

/** Tabla de frecuencias editable con su gráfico de barras o circular. */
export function FrequencyVisual({ id }: { id: string }) {
  const [counts, setCounts] = useState([8, 6, 4, 2]);
  const [chart, setChart] = useState("barras");
  const total = counts.reduce((a, b) => a + b, 0);
  const rel = counts.map((f) => (total ? f / total : 0));
  const max = Math.max(1, ...counts);
  let angle = 0;
  const sectors = counts.map((f, i) => {
    const start = angle;
    angle += total ? (f / total) * 360 : 0;
    return { i, start, end: angle };
  });
  const point = (deg: number) => [100 + 80 * Math.sin((deg * Math.PI) / 180), 100 - 80 * Math.cos((deg * Math.PI) / 180)];
  return (
    <>
      {CATEGORIES.map((name, i) => (
        <Slider key={name} id={`${id}-c${i}`} label={`${name} (frecuencia absoluta)`} value={counts[i]} min={0} max={20}
          onChange={(v) => setCounts((c) => c.map((x, k) => (k === i ? v : x)))} />
      ))}
      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <caption className="sr-only">Tabla de frecuencias</caption>
          <thead>
            <tr className="text-left text-slate-300">
              <th scope="col" className="py-1 pr-2">Deporte</th><th scope="col" className="pr-2">fᵢ</th><th scope="col" className="pr-2">hᵢ</th><th scope="col" className="pr-2">%</th><th scope="col">ángulo</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORIES.map((name, i) => (
              <tr key={name}>
                <th scope="row" className="py-1 pr-2 text-left font-semibold">{name}</th>
                <td className="pr-2">{counts[i]}</td>
                <td className="pr-2">{num(Math.round(rel[i] * 100) / 100)}</td>
                <td className="pr-2">{num(Math.round(rel[i] * 1000) / 10)}</td>
                <td>{num(Math.round(rel[i] * 3600) / 10)}°</td>
              </tr>
            ))}
            <tr className="border-t border-slate-600 font-bold">
              <th scope="row" className="py-1 pr-2 text-left">Total</th><td className="pr-2">{total}</td><td className="pr-2">{total ? 1 : 0}</td><td className="pr-2">{total ? 100 : 0}</td><td>{total ? 360 : 0}°</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Toggle label="Tipo de gráfico" value={chart} onChange={setChart} options={[["barras", "Barras"], ["circular", "Circular"]]} />
      {chart === "barras" ? (
        <div role="img" aria-label={`Gráfico de barras: ${CATEGORIES.map((c, i) => `${c} ${counts[i]}`).join(", ")}.`}
          className="flex h-40 items-end gap-3 rounded-lg bg-slate-950 p-3">
          {counts.map((f, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1 self-stretch">
              <span className="text-xs tabular-nums text-slate-200">{f}</span>
              <span aria-hidden="true" className={`w-full rounded-t ${BAR_FILLS[i]}`} style={{ height: `${(f / max) * 100}%` }} />
              <span className="text-[11px] text-slate-300">{CATEGORIES[i]}</span>
            </div>
          ))}
        </div>
      ) : (
        <svg role="img" viewBox="0 0 200 200" className="mx-auto w-full max-w-56"
          aria-label={`Gráfico circular: ${CATEGORIES.map((c, i) => `${c} ${num(Math.round(rel[i] * 3600) / 10)}°`).join(", ")}.`}>
          {total === 0 ? <circle cx={100} cy={100} r={80} className="fill-slate-800" /> : sectors.map(({ i, start, end }) => {
            if (end - start >= 359.999) return <circle key={i} cx={100} cy={100} r={80} className={SECTOR_FILLS[i]} />;
            if (end - start <= 0) return null;
            const [x1, y1] = point(start);
            const [x2, y2] = point(end);
            return <path key={i} d={`M100,100 L${x1},${y1} A80,80 0 ${end - start > 180 ? 1 : 0} 1 ${x2},${y2} Z`} className={`${SECTOR_FILLS[i]} stroke-slate-950`} strokeWidth={1.5} />;
          })}
        </svg>
      )}
      <p className="text-sm text-slate-300">
        <MathText text={total ? `hᵢ = fᵢ ÷ ${total}; el ángulo de cada sector es hᵢ × 360°.` : "Sin datos no hay frecuencias relativas."} />
      </p>
      <Challenge goals={[
        { text: "Haz que el fútbol ocupe exactamente un cuarto del círculo (90°).", met: total > 0 && counts[0] * 4 === total },
        { text: "Con 20 datos en total, consigue que el vóley sea el 40 %.", met: total === 20 && counts[1] === 8 },
        { text: "Consigue que dos deportes tengan la misma frecuencia relativa sin que la tabla cambie de total.", met: total === 20 && new Set(counts).size < counts.length, hint: "El total inicial es 20." },
      ]} />
    </>
  );
}

const PI = 3.14;
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Desarrollo plano de una caja o de un cilindro, con su superficie y su volumen. */
export function NetVisual({ id }: { id: string }) {
  const [shape, setShape] = useState("caja");
  const [a, setA] = useState(6);
  const [b, setB] = useState(2);
  const [h, setH] = useState(2);
  const box = shape === "caja";
  const lateral = box ? 2 * (a + b) * h : r2(2 * PI * a * h);
  const bases = box ? 2 * a * b : r2(2 * PI * a * a);
  const total = r2(lateral + bases);
  const volume = box ? a * b * h : r2(PI * a * a * h);
  const u = 12;
  return (
    <>
      <Toggle label="Cuerpo" value={shape} onChange={setShape} options={[["caja", "Caja (prisma)"], ["cilindro", "Cilindro"]]} />
      <Slider id={`${id}-a`} label={box ? "Largo de la base (cm)" : "Radio (cm)"} value={a} min={1} max={6} onChange={setA} />
      {box && <Slider id={`${id}-b`} label="Ancho de la base (cm)" value={b} min={1} max={6} onChange={setB} />}
      <Slider id={`${id}-h`} label="Altura (cm)" value={h} min={1} max={6} onChange={setH} />
      {box ? (
        <svg role="img" viewBox={`0 0 ${(2 * a + 2 * b) * u + 4} ${(h + 2 * b) * u + 4}`} className="mx-auto w-full max-w-md rounded-lg bg-slate-950"
          aria-label={`Desarrollo de una caja de ${a} por ${b} por ${h}: cuatro caras laterales en fila, de largo total ${2 * (a + b)} y alto ${h}, y dos bases de ${a} por ${b}.`}>
          {[a, b, a, b].map((w, i) => {
            const x = 2 + [0, a, a + b, 2 * a + b][i] * u;
            return <rect key={i} x={x} y={2 + b * u} width={w * u} height={h * u} className="fill-cyan-800 stroke-cyan-200" />;
          })}
          <rect x={2} y={2} width={a * u} height={b * u} className="fill-amber-500/70 stroke-amber-100" />
          <rect x={2} y={2 + (b + h) * u} width={a * u} height={b * u} className="fill-amber-500/70 stroke-amber-100" />
        </svg>
      ) : (
        <svg role="img" viewBox="0 0 320 200" className="mx-auto w-full max-w-md rounded-lg bg-slate-950"
          aria-label={`Desarrollo de un cilindro de radio ${a} y altura ${h}: un rectángulo de ${num(r2(2 * PI * a))} por ${h} y dos círculos de radio ${a}.`}>
          <rect x={10} y={100 - h * 8} width={Math.min(300, 2 * PI * a * 8)} height={h * 16} className="fill-cyan-800 stroke-cyan-200" />
          <circle cx={40} cy={100 - h * 8 - a * 5} r={a * 5} className="fill-amber-500/70 stroke-amber-100" />
          <circle cx={40} cy={100 + h * 8 + a * 5} r={a * 5} className="fill-amber-500/70 stroke-amber-100" />
        </svg>
      )}
      <p className="text-sm font-semibold tabular-nums">
        <MathText text={box
          ? `Área lateral = perímetro de la base × altura = ${2 * (a + b)} × ${h} = ${lateral} cm²`
          : `Área lateral ≈ 2 × 3,14 × ${a} × ${h} = ${num(lateral)} cm²`} /><br />
        <MathText text={box ? `Bases = 2 × ${a} × ${b} = ${bases} cm²` : `Bases ≈ 2 × 3,14 × ${a * a} = ${num(bases)} cm²`} /><br />
        Área total = <strong>{num(total)} cm²</strong> · Volumen = <strong>{num(volume)} cm³</strong>
      </p>
      <Challenge goals={[
        { text: "Construye una caja de 24 cm³ que use el menor cartón posible.", met: box && a * b * h === 24 && total === 52, hint: "Prueba cajas de 24 cm³ con medidas parecidas entre sí." },
        { text: "Haz un cubo cuya superficie sea 54 cm².", met: box && a === 3 && b === 3 && h === 3 },
        { text: "En el cilindro, consigue que el área lateral supere a la de las dos bases juntas.", met: !box && lateral > bases, hint: "Compara 2πrh con 2πr²: ¿qué tiene que pasar entre h y r?" },
      ]} />
    </>
  );
}

const MAGNITUDES = {
  longitud: { base: "m", units: ["km", "hm", "dam", "m", "dm", "cm", "mm"] },
  masa: { base: "g", units: ["kg", "hg", "dag", "g", "dg", "cg", "mg"] },
  capacidad: { base: "L", units: ["kL", "hL", "daL", "L", "dL", "cL", "mL"] },
} as const;
type Magnitude = keyof typeof MAGNITUDES;

/** Escalera de unidades: la misma medida escrita en las siete unidades. */
export function MetricVisual({ id }: { id: string }) {
  const [kind, setKind] = useState<Magnitude>("longitud");
  const [tenths, setTenths] = useState(12);
  const [from, setFrom] = useState(0);
  const units = MAGNITUDES[kind].units;
  const value = tenths / 10;
  const inUnit = (k: number) => Math.round(value * 10 ** (k - from) * 1e6) / 1e6;
  return (
    <>
      <Toggle label="Magnitud" value={kind} onChange={(k) => setKind(k as Magnitude)}
        options={[["longitud", "Longitud"], ["masa", "Masa"], ["capacidad", "Capacidad"]]} />
      <Slider id={`${id}-value`} label="Medida" value={value} min={0.1} max={10} step={0.1} onChange={(v) => setTenths(Math.round(v * 10))} />
      <Toggle label="Unidad de la medida" value={String(from)} onChange={(k) => setFrom(Number(k))}
        options={units.map((u, k) => [String(k), u] as [string, string])} />
      <div role="img" aria-label={`${num(value)} ${units[from]} en cada unidad: ${units.map((u, k) => `${num(inUnit(k))} ${u}`).join(", ")}.`} className="overflow-x-auto">
        <table className="w-full text-center text-sm tabular-nums">
          <thead>
            <tr>{units.map((u, k) => <th key={u} scope="col" className={`px-1 py-1 ${k === from ? "text-amber-200" : "text-slate-300"}`}>{u}</th>)}</tr>
          </thead>
          <tbody>
            <tr>{units.map((u, k) => <td key={u} className={`px-1 py-1 ${k === from ? "font-bold text-amber-200" : ""}`}>{num(inUnit(k))}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-300">
        Hacia la derecha la unidad es 10 veces menor y el número se multiplica por 10; hacia la izquierda se divide entre 10.
      </p>
      <Challenge goals={[
        { text: "Expresa 2,5 km y lee cuántos metros son.", met: kind === "longitud" && from === 0 && value === 2.5 },
        { text: "Escribe 0,3 L y lee cuántos mililitros son.", met: kind === "capacidad" && from === 3 && value === 0.3 },
        { text: "Escribe exactamente 1 kg usando una unidad menor que el kilogramo.", met: kind === "masa" && from > 0 && Math.abs(inUnit(0) - 1) < 1e-9, hint: "¿Cuántos hectogramos forman un kilogramo?" },
      ]} />
    </>
  );
}

/** Modelo de área de (x + p)(x + q) = x² + (p + q)x + pq. */
export function TrinomialVisual({ id }: { id: string }) {
  const [p, setP] = useState(2);
  const [q, setQ] = useState(3);
  const X = 120,
    u = 14;
  const W = X + q * u,
    H = X + p * u;
  const trinomial = `x² + ${p + q}x + ${p * q}`;
  return (
    <>
      <Slider id={`${id}-p`} label="Número p" value={p} min={1} max={8} onChange={setP} />
      <Slider id={`${id}-q`} label="Número q" value={q} min={1} max={8} onChange={setQ} />
      <svg role="img" viewBox={`0 0 ${W + 4} ${H + 4}`} className="mx-auto w-full max-w-xs rounded-lg bg-slate-950"
        aria-label={`Rectángulo de lados x + ${p} y x + ${q}: un cuadrado x², ${p + q} tiras de área x y ${p * q} cuadraditos de 1.`}>
        <rect x={2} y={2} width={X} height={X} className="fill-cyan-700 stroke-slate-950" />
        <text x={2 + X / 2} y={2 + X / 2} textAnchor="middle" dominantBaseline="middle" className="fill-white text-[18px] font-bold">x²</text>
        {Array.from({ length: q }, (_, i) => <rect key={`q${i}`} x={2 + X + i * u} y={2} width={u} height={X} className="fill-amber-400 stroke-slate-950" />)}
        {Array.from({ length: p }, (_, i) => <rect key={`p${i}`} x={2} y={2 + X + i * u} width={X} height={u} className="fill-amber-400 stroke-slate-950" />)}
        {Array.from({ length: p * q }, (_, k) => (
          <rect key={`u${k}`} x={2 + X + (k % q) * u} y={2 + X + Math.floor(k / q) * u} width={u} height={u} className="fill-fuchsia-400 stroke-slate-950" />
        ))}
      </svg>
      <p className="text-lg font-bold">
        <MathText text={`(x + ${p})(x + ${q}) = ${trinomial}`} />
      </p>
      <p className="text-sm text-slate-300">
        <MathText text={`Las tiras ámbar suman ${p} + ${q} = ${p + q} veces x y los cuadraditos ${p} × ${q} = ${p * q}: para factorizar se buscan dos números con esa suma y ese producto.`} />
      </p>
      <Challenge goals={[
        { text: "Factoriza x² + 7x + 12 armando su rectángulo.", met: p + q === 7 && p * q === 12 },
        { text: "Arma un trinomio cuadrado perfecto con término independiente 25.", met: p === 5 && q === 5 },
        { text: "Consigue un trinomio cuyo término en x sea 8 y el independiente 15.", met: p + q === 8 && p * q === 15 },
      ]} />
    </>
  );
}

const GROUPED_BINS = [
  { label: "[0 − 10>", li: 0, ls: 10, xi: 5 },
  { label: "[10 − 20>", li: 10, ls: 20, xi: 15 },
  { label: "[20 − 30]", li: 20, ls: 30, xi: 25 },
] as const;
const GROUPED_INITIAL = [4, 10, 6];
const GROUPED_A = 10;

/**
 * Simulador completo de tabla de datos agrupados en intervalos con histograma
 * en vivo, cálculo en tiempo real de Media (x̄), Mediana exacta (Me) y Moda
 * exacta (Mo), y constructor interactivo de intervalos (R, k = √n, A = R ÷ k).
 */
export function GroupedDataVisual({ id }: { id: string }) {
  const [mode, setMode] = useState("tabla");
  const [freqs, setFreqs] = useState<number[]>(GROUPED_INITIAL);
  const [minVal, setMinVal] = useState(4);
  const [maxVal, setMaxVal] = useState(20);
  const [sampleSize, setSampleSize] = useState(16);

  const total = freqs.reduce((acc, f) => acc + f, 0);
  const cum = freqs.reduce<number[]>((acc, f) => [...acc, (acc.at(-1) ?? 0) + f], []);
  const products = freqs.map((f, i) => f * GROUPED_BINS[i].xi);
  const sumProducts = products.reduce((acc, p) => acc + p, 0);
  const maxFreq = Math.max(1, ...freqs);

  // Media agrupada
  const mean = total > 0 ? sumProducts / total : null;

  // Mediana exacta
  const half = total / 2;
  const medianIdx = total > 0 ? cum.findIndex((F) => F >= half) : -1;
  const medianBin = medianIdx >= 0 ? GROUPED_BINS[medianIdx] : null;
  const medianFant = medianIdx > 0 ? cum[medianIdx - 1] : 0;
  const medianFi = medianIdx >= 0 ? freqs[medianIdx] : 0;
  const median =
    medianBin && medianFi > 0
      ? medianBin.li + ((half - medianFant) / medianFi) * GROUPED_A
      : null;

  // Moda exacta
  const topFreq = Math.max(...freqs);
  const modalIndices = freqs.flatMap((f, i) => (f === topFreq && topFreq > 0 ? [i] : []));
  const uniqueModal = modalIndices.length === 1;
  const modalIdx = uniqueModal ? modalIndices[0] : -1;
  const modalBin = modalIdx >= 0 ? GROUPED_BINS[modalIdx] : null;
  const d1 = modalIdx >= 0 ? freqs[modalIdx] - (freqs[modalIdx - 1] ?? 0) : 0;
  const d2 = modalIdx >= 0 ? freqs[modalIdx] - (freqs[modalIdx + 1] ?? 0) : 0;
  const modeVal =
    modalBin && d1 + d2 > 0
      ? modalBin.li + (d1 / (d1 + d2)) * GROUPED_A
      : null;

  // Constructor de intervalos
  const safeMax = Math.max(minVal + 4, maxVal);
  const range = safeMax - minVal;
  const k = Math.max(2, Math.round(Math.sqrt(sampleSize)));
  const amp = Math.round((range / k) * 100) / 100;
  const builtBins = Array.from({ length: k }, (_, i) => {
    const start = Math.round((minVal + i * amp) * 100) / 100;
    const end = i === k - 1 ? safeMax : Math.round((minVal + (i + 1) * amp) * 100) / 100;
    return `[${num(start)} − ${num(end)}${i === k - 1 ? "]" : ">"}`;
  });

  function stepFreq(index: number, delta: number) {
    setFreqs((prev) => prev.map((f, i) => (i === index ? Math.max(0, Math.min(20, f + delta)) : f)));
  }

  return (
    <div className="space-y-4">
      <Toggle
        label="Modo del laboratorio de intervalos"
        value={mode}
        onChange={setMode}
        options={[
          ["tabla", "Simulador de tabla e histograma"],
          ["constructor", "Constructor de intervalos"],
        ]}
      />

      {mode === "tabla" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-300">
              <strong className="text-white">Minutos diarios jugando videojuegos:</strong> ajusta las frecuencias (fᵢ) y observa cómo se actualizan las columnas, las fórmulas y el histograma.
            </p>
            <button
              type="button"
              onClick={() => setFreqs(GROUPED_INITIAL)}
              className="min-h-11 rounded-xl border border-slate-600 bg-slate-900 px-3 text-xs font-bold text-slate-200 hover:border-cyan-300/60 hover:text-white"
            >
              Restaurar tabla
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-700 bg-slate-950/80 p-3">
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">Tabla de intervalos de minutos jugando videojuegos</caption>
              <thead>
                <tr className="border-b border-slate-700 text-left text-xs uppercase tracking-wider text-slate-300">
                  <th scope="col" className="py-2 pr-3">Intervalo</th>
                  <th scope="col" className="px-2 py-2">Marca (xᵢ)</th>
                  <th scope="col" className="px-2 py-2">Frecuencia (fᵢ)</th>
                  <th scope="col" className="px-2 py-2">Acumulada (Fᵢ)</th>
                  <th scope="col" className="py-2 pl-2">xᵢ · fᵢ</th>
                </tr>
              </thead>
              <tbody>
                {GROUPED_BINS.map((bin, i) => {
                  const isModal = modalIdx === i;
                  return (
                    <tr
                      key={bin.label}
                      className={`border-b border-slate-800 ${isModal ? "bg-amber-950/20" : ""}`}
                    >
                      <th scope="row" className="py-2 pr-3 text-left font-bold text-white">
                        {bin.label}
                        {isModal && (
                          <span className="ml-2 rounded-full bg-amber-300/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                            Modal
                          </span>
                        )}
                      </th>
                      <td className="px-2 py-2 text-cyan-200">{bin.xi}</td>
                      <td className="px-2 py-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => stepFreq(i, -1)}
                            disabled={freqs[i] <= 0}
                            aria-label={`Restar 1 a la frecuencia de ${bin.label}`}
                            className="grid size-11 place-items-center rounded-lg border border-slate-600 bg-slate-900 font-bold text-white hover:border-cyan-300 disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="min-w-6 text-center font-bold text-white">{freqs[i]}</span>
                          <button
                            type="button"
                            onClick={() => stepFreq(i, 1)}
                            disabled={freqs[i] >= 20}
                            aria-label={`Sumar 1 a la frecuencia de ${bin.label}`}
                            className="grid size-11 place-items-center rounded-lg border border-slate-600 bg-slate-900 font-bold text-white hover:border-cyan-300 disabled:opacity-40"
                          >
                            +
                          </button>
                          <input
                            id={`${id}-gf-${i}`}
                            type="range"
                            min={0}
                            max={20}
                            value={freqs[i]}
                            aria-label={`Frecuencia de ${bin.label}`}
                            onChange={(e) => {
                              const next = Number(e.target.value);
                              setFreqs((prev) => prev.map((f, idx) => (idx === i ? next : f)));
                            }}
                            className="min-h-8 w-20 accent-cyan-300"
                          />
                        </div>
                      </td>
                      <td className="px-2 py-2 text-emerald-200">{cum[i]}</td>
                      <td className="py-2 pl-2 font-semibold text-slate-100">{products[i]}</td>
                    </tr>
                  );
                })}
                <tr className="font-bold text-white">
                  <th scope="row" className="py-2 pr-3 text-left">TOTAL</th>
                  <td className="px-2 py-2 text-slate-400">—</td>
                  <td className="px-2 py-2 text-cyan-200">n = {total}</td>
                  <td className="px-2 py-2 text-slate-400">—</td>
                  <td className="py-2 pl-2 text-cyan-200">Σ = {sumProducts}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/25 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-cyan-200">1. Media agrupada (x̄)</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                {mean === null ? "—" : num(r2(mean))}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {mean === null
                  ? "Añade al menos un dato para calcularla."
                  : `${sumProducts} ÷ ${total} = ${num(r2(mean))}`}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/25 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-200">2. Mediana exacta (Me)</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                {median === null ? "—" : num(r2(median))}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {median === null || !medianBin
                  ? "Añade datos para ubicar n ÷ 2."
                  : `Cae en ${medianBin.label}: ${medianBin.li} + ((${num(half)} − ${medianFant}) ÷ ${medianFi}) × ${GROUPED_A}`}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-amber-950/25 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-200">3. Moda exacta (Mo)</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
                {modeVal === null ? "Empate" : num(r2(modeVal))}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {modeVal === null || !modalBin
                  ? total === 0
                    ? "Sin datos en la tabla."
                    : "Dos o más intervalos empatan en la frecuencia mayor."
                  : `Cae en ${modalBin.label}: ${modalBin.li} + (${d1} ÷ (${d1} + ${d2})) × ${GROUPED_A}`}
              </p>
            </div>
          </div>

          <div
            role="img"
            aria-label={`Histograma de frecuencias: ${GROUPED_BINS.map((b, i) => `${b.label} tiene ${freqs[i]}`).join(", ")}.${modalBin ? ` El intervalo modal es ${modalBin.label}.` : ""}`}
            className="rounded-2xl border border-slate-700 bg-slate-950 p-4"
          >
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-300">
              Histograma en vivo
            </p>
            <div className="flex h-36 items-end gap-2">
              {GROUPED_BINS.map((bin, i) => {
                const isModal = modalIdx === i;
                return (
                  <div key={bin.label} className="flex flex-1 flex-col items-center justify-end gap-1.5 self-stretch">
                    <span className="text-xs font-bold tabular-nums text-slate-200">{freqs[i]}</span>
                    <span
                      aria-hidden="true"
                      className={`w-full rounded-t-lg transition-all ${
                        isModal ? "bg-amber-300" : "bg-cyan-400/80"
                      }`}
                      style={{ height: `${freqs[i] === 0 ? 4 : Math.max(10, (freqs[i] / maxFreq) * 100)}%` }}
                    />
                    <span className="text-xs font-semibold text-slate-300">{bin.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <Challenge
            goals={[
              { text: "Haz que la media agrupada (x̄) sea exactamente 15.", met: mean !== null && Math.abs(mean - 15) < 1e-9, hint: "Cuando el primer y el tercer intervalo tienen la misma frecuencia, el promedio cae justo en 15." },
              { text: "Consigue que el intervalo modal sea [20 − 30].", met: modalIdx === 2 && uniqueModal },
              { text: "Con 20 datos en total, haz que la mediana caiga en el primer intervalo [0 − 10>.", met: total === 20 && medianIdx === 0, hint: "Necesitas que F₁ llegue al menos a n ÷ 2 = 10." },
            ]}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Prueba cómo se construyen los intervalos («cajones») a partir del dato menor, el mayor y la cantidad de datos (n).
          </p>
          <Slider
            id={`${id}-min`}
            label="Dato menor"
            value={minVal}
            min={0}
            max={20}
            onChange={(v) => {
              setMinVal(v);
              if (maxVal < v + 4) setMaxVal(v + 4);
            }}
          />
          <Slider
            id={`${id}-max`}
            label="Dato mayor"
            value={safeMax}
            min={minVal + 4}
            max={60}
            onChange={setMaxVal}
          />
          <Slider
            id={`${id}-n`}
            label="Cantidad de datos (n)"
            value={sampleSize}
            min={4}
            max={36}
            onChange={setSampleSize}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-cyan-400/30 bg-slate-950/90 p-3.5">
              <p className="text-xs font-bold uppercase text-cyan-200">Paso 1 · Rango (R)</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-white">{safeMax} − {minVal} = {range}</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-slate-950/90 p-3.5">
              <p className="text-xs font-bold uppercase text-emerald-200">Paso 2 · Intervalos (k)</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-white">√{sampleSize} ≈ {k} cajones</p>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-slate-950/90 p-3.5">
              <p className="text-xs font-bold uppercase text-amber-200">Paso 3 · Amplitud (A)</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-white">{range} ÷ {k} = {num(amp)}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-950/80 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Intervalos resultantes (sumando A = {num(amp)} desde {minVal})
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {builtBins.map((label, idx) => (
                <li
                  key={`${label}-${idx}`}
                  className="rounded-xl border border-cyan-300/30 bg-cyan-950/40 px-3 py-1.5 text-sm font-bold tabular-nums text-cyan-100"
                >
                  Cajón {idx + 1}: {label}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-amber-200">
              Recuerda: el último intervalo siempre lleva corchete cerrado ] al final para atrapar al dato mayor ({safeMax}).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Región sombreada: área de la figura completa menos (o más) la parte coloreada. */
export function ShadedVisual({ id }: { id: string }) {
  const [shape, setShape] = useState("marco");
  const [w, setW] = useState(8);
  const [h, setH] = useState(8);
  const [t, setT] = useState(1);
  const [side, setSide] = useState(6);
  const [base, setBase] = useState(6);
  const [alto, setAlto] = useState(4);
  const u = 12;
  let whole = 0;
  let part = 0;
  let shaded = 0;
  let text: string;
  if (shape === "marco") {
    whole = w * h;
    part = (w - 2 * t) * (h - 2 * t);
    shaded = whole - part;
    text = `Marco = rectángulo − hueco = ${w} × ${h} − ${w - 2 * t} × ${h - 2 * t} = ${whole} − ${part} = ${shaded} cm²`;
  } else if (shape === "circulo") {
    whole = side * side;
    part = r2(PI * (side / 2) ** 2);
    shaded = r2(whole - part);
    text = `Esquinas = cuadrado − círculo ≈ ${side} × ${side} − 3,14 × ${num(side / 2)}² = ${whole} − ${num(part)} = ${num(shaded)} cm²`;
  } else {
    whole = base * alto;
    part = r2((PI * (base / 2) ** 2) / 2);
    shaded = r2(whole + part);
    text = `Ventana = rectángulo + semicírculo ≈ ${base} × ${alto} + 3,14 × ${num(base / 2)}² ÷ 2 = ${whole} + ${num(part)} = ${num(shaded)} cm²`;
  }
  const label =
    shape === "marco"
      ? `Rectángulo de ${w} por ${h} con un hueco de ${w - 2 * t} por ${h - 2 * t}; el marco mide ${shaded} centímetros cuadrados.`
      : shape === "circulo"
        ? `Cuadrado de lado ${side} con un círculo inscrito de radio ${num(side / 2)}; las esquinas sombreadas miden ${num(shaded)} centímetros cuadrados.`
        : `Rectángulo de ${base} por ${alto} con un semicírculo de radio ${num(base / 2)} encima; el conjunto mide ${num(shaded)} centímetros cuadrados.`;
  return (
    <>
      <Toggle label="Figura" value={shape} onChange={setShape}
        options={[["marco", "Marco"], ["circulo", "Cuadrado con círculo"], ["ventana", "Ventana con semicírculo"]]} />
      {shape === "marco" && (
        <>
          <Slider id={`${id}-w`} label="Ancho (cm)" value={w} min={8} max={14} onChange={setW} />
          <Slider id={`${id}-h`} label="Alto (cm)" value={h} min={8} max={14} onChange={setH} />
          <Slider id={`${id}-t`} label="Grosor del marco (cm)" value={t} min={1} max={3} onChange={setT} />
        </>
      )}
      {shape === "circulo" && <Slider id={`${id}-s`} label="Lado del cuadrado (cm)" value={side} min={2} max={12} onChange={setSide} />}
      {shape === "ventana" && (
        <>
          <Slider id={`${id}-b`} label="Base (cm)" value={base} min={2} max={12} onChange={setBase} />
          <Slider id={`${id}-a`} label="Altura del rectángulo (cm)" value={alto} min={1} max={10} onChange={setAlto} />
        </>
      )}
      <svg role="img" viewBox="0 0 220 190" className="mx-auto w-full max-w-sm rounded-lg bg-slate-950" aria-label={label}>
        {shape === "marco" && (
          <path fillRule="evenodd" className="fill-amber-500/60 stroke-amber-100"
            d={`M 10 10 h ${w * u} v ${h * u} h ${-w * u} Z M ${10 + t * u} ${10 + t * u} h ${(w - 2 * t) * u} v ${(h - 2 * t) * u} h ${-(w - 2 * t) * u} Z`} />
        )}
        {shape === "circulo" && (
          <path fillRule="evenodd" className="fill-amber-500/60 stroke-amber-100"
            d={`M 10 10 h ${side * u} v ${side * u} h ${-side * u} Z M ${10 + side * u} ${10 + (side * u) / 2} a ${(side * u) / 2} ${(side * u) / 2} 0 1 0 ${-side * u} 0 a ${(side * u) / 2} ${(side * u) / 2} 0 1 0 ${side * u} 0 Z`} />
        )}
        {shape === "ventana" && (
          <path className="fill-amber-500/60 stroke-amber-100"
            d={`M 10 ${10 + (base * u) / 2 + alto * u} v ${-alto * u} a ${(base * u) / 2} ${(base * u) / 2} 0 0 1 ${base * u} 0 v ${alto * u} Z`} />
        )}
      </svg>
      <p className="text-sm font-semibold tabular-nums"><MathText text={text} /></p>
      <Challenge goals={[
        { text: "Haz un marco cuya área sombreada sea 32 cm².", met: shape === "marco" && shaded === 32, hint: "Con grosor 1, prueba ancho 10 y alto 8: 80 − 48." },
        { text: "Haz que las esquinas del cuadrado con círculo midan 3,44 cm².", met: shape === "circulo" && shaded === 3.44, hint: "Prueba con un cuadrado de lado 4." },
        { text: "Haz una ventana cuyo semicírculo tenga menos área que su rectángulo.", met: shape === "ventana" && part < whole, hint: "Aumenta la altura del rectángulo o reduce la base." },
      ]} />
    </>
  );
}

/** Ángulo central, ángulo inscrito y longitud de un arco. */
export function CircumferenceVisual({ id }: { id: string }) {
  const [arc, setArc] = useState(100);
  const [r, setR] = useState(5);
  const R = 70;
  const [cx, cy] = [110, 95];
  const at = (deg: number): [number, number] => [cx + R * Math.cos((deg * Math.PI) / 180), cy - R * Math.sin((deg * Math.PI) / 180)];
  const a = at(90 - arc / 2);
  const b = at(90 + arc / 2);
  const p = at(270);
  const length = r2((arc / 360) * 2 * PI * r);
  const large = arc > 180 ? 1 : 0;
  return (
    <>
      <Slider id={`${id}-arc`} label="Arco AB (°)" value={arc} min={20} max={340} step={10} onChange={setArc} />
      <Slider id={`${id}-r`} label="Radio (cm)" value={r} min={1} max={10} onChange={setR} />
      <svg role="img" viewBox="0 0 220 190" className="mx-auto w-full max-w-sm rounded-lg bg-slate-950"
        aria-label={`Circunferencia con un arco AB de ${arc}°. El ángulo central AOB mide ${arc}° y el ángulo inscrito APB, que abarca el mismo arco, mide ${num(arc / 2)}°.`}>
        <circle cx={cx} cy={cy} r={R} className="fill-cyan-900/20 stroke-cyan-300" />
        <path d={`M ${a[0]} ${a[1]} A ${R} ${R} 0 ${large} 0 ${b[0]} ${b[1]}`} className="fill-none stroke-amber-300" strokeWidth={4} />
        <line x1={cx} y1={cy} x2={a[0]} y2={a[1]} className="stroke-rose-300" />
        <line x1={cx} y1={cy} x2={b[0]} y2={b[1]} className="stroke-rose-300" />
        <line x1={p[0]} y1={p[1]} x2={a[0]} y2={a[1]} className="stroke-emerald-300" />
        <line x1={p[0]} y1={p[1]} x2={b[0]} y2={b[1]} className="stroke-emerald-300" />
        {[["O", cx, cy + 14], ["A", a[0] + 10, a[1]], ["B", b[0] - 10, b[1]], ["P", p[0], p[1] + 14]].map(([n, x, y]) => (
          <text key={String(n)} x={Number(x)} y={Number(y)} textAnchor="middle" className="fill-slate-200 text-[11px]">{n}</text>
        ))}
      </svg>
      <p className="text-sm font-semibold tabular-nums">
        Ángulo central AOB = arco = <strong>{arc}°</strong> · Ángulo inscrito APB = {arc} ÷ 2 = <strong>{num(arc / 2)}°</strong>
        <br />
        <MathText text={`Longitud del arco ≈ ${arc} ÷ 360 × 2 × 3,14 × ${r} = ${num(length)} cm`} />
      </p>
      <Challenge goals={[
        { text: "Haz que el ángulo inscrito mida 40°.", met: arc === 80, hint: "El inscrito es la mitad del arco: ¿qué arco da 40°?" },
        { text: "Pon el arco en 180° (AB es un diámetro): el ángulo inscrito mide 90°.", met: arc === 180, hint: "Un arco de media vuelta." },
        { text: "Consigue un arco de 15,7 cm de longitud.", met: length === 15.7, hint: "Prueba un cuarto de vuelta con radio 10, o media vuelta con radio 5." },
      ]} />
    </>
  );
}

/** Dos cambios porcentuales seguidos sobre un precio de 100. */
export function SuccessiveVisual({ id }: { id: string }) {
  const [a, setA] = useState(10);
  const [b, setB] = useState(10);
  const after1 = (100 * (100 + a)) / 100;
  const after2 = ((100 + a) * (100 + b)) / 100;
  const total = after2 - 100;
  const bars = [["Inicio", 100], ["Tras el 1.º", after1], ["Tras el 2.º", after2]] as const;
  const top = Math.max(...bars.map(([, x]) => x), 100);
  const verb = (x: number) => (x > 0 ? "aumento" : x < 0 ? "descuento" : "cambio");
  return (
    <>
      <Slider id={`${id}-a`} label="Primer cambio (%)" value={a} min={-50} max={50} step={5} onChange={setA} />
      <Slider id={`${id}-b`} label="Segundo cambio (%)" value={b} min={-50} max={50} step={5} onChange={setB} />
      <svg role="img" viewBox="0 0 260 150" className="mx-auto w-full max-w-sm rounded-lg bg-slate-950"
        aria-label={`Un precio de 100 pasa a ${num(after1)} tras el primer cambio de ${a}% y a ${num(after2)} tras el segundo de ${b}%.`}>
        {bars.map(([name, value], i) => {
          const h = (value / top) * 90;
          return (
            <g key={name}>
              <rect x={25 + i * 80} y={110 - h} width={50} height={h} className={i === 0 ? "fill-slate-500" : "fill-cyan-600"} />
              <text x={50 + i * 80} y={104 - h} textAnchor="middle" className="fill-slate-100 text-[11px] font-bold">{num(value)}</text>
              <text x={50 + i * 80} y={128} textAnchor="middle" className="fill-slate-300 text-[10px]">{name}</text>
            </g>
          );
        })}
      </svg>
      <p className="text-sm font-semibold tabular-nums">
        <MathText text={`100 × ${num((100 + a) / 100)} × ${num((100 + b) / 100)} = ${num(after2)}`} /><br />
        Cambio total: <strong>{num(total)}%</strong> ({verb(total)} único equivalente de {num(Math.abs(total))}%)
        {a + b !== total && <> · No es {num(a + b)}%: los porcentajes no se suman.</>}
      </p>
      <Challenge goals={[
        { text: "Sube 20% y baja 20%: el precio final debe ser 96.", met: a === 20 && b === -20, hint: "El segundo 20% se calcula sobre 120." },
        { text: "Consigue dos descuentos seguidos que equivalgan a un descuento único de 40%.", met: a < 0 && b < 0 && total === -40, hint: "Prueba 20% y 25%: 0,8 × 0,75." },
        { text: "Encuentra un aumento y un descuento (ninguno en 0) que dejen el precio otra vez en 100.", met: a !== 0 && b !== 0 && after2 === 100, hint: "El descuento debe ser menor que el aumento: prueba +25% y luego una baja de 20%." },
      ]} />
    </>
  );
}

/** Superficie de la esfera frente al círculo máximo y al cilindro que la envuelve. */
export function SphereVisual({ id }: { id: string }) {
  const [r, setR] = useState(5);
  const circle = r2(PI * r * r);
  const sphere = r2(4 * PI * r * r);
  const half = r2(2 * PI * r * r);
  const lateral = r2(2 * PI * r * 2 * r);
  const s = 9;
  return (
    <>
      <Slider id={`${id}-r`} label="Radio de la esfera (cm)" value={r} min={1} max={10} onChange={setR} />
      <svg role="img" viewBox="0 0 260 150" className="mx-auto w-full max-w-sm rounded-lg bg-slate-950"
        aria-label={`Esfera de radio ${r} dentro de un cilindro de radio ${r} y altura ${2 * r}. Su superficie, ${num(sphere)} centímetros cuadrados, es cuatro veces el área del círculo máximo, ${num(circle)}.`}>
        <rect x={130 - r * s} y={75 - r * s} width={2 * r * s} height={2 * r * s} className="fill-cyan-900/30 stroke-cyan-300" />
        <circle cx={130} cy={75} r={r * s} className="fill-amber-500/50 stroke-amber-100" />
        <line x1={130} y1={75} x2={130 + r * s} y2={75} className="stroke-rose-300" strokeWidth={2} />
        <text x={130 + (r * s) / 2} y={69} textAnchor="middle" className="fill-slate-100 text-[11px] font-bold">r = {r}</text>
      </svg>
      <p className="text-sm font-semibold tabular-nums">
        <MathText text={`Círculo máximo ≈ 3,14 × ${r}² = ${num(circle)} cm²`} /><br />
        <MathText text={`Esfera ≈ 4 × 3,14 × ${r}² = ${num(sphere)} cm² (4 círculos máximos)`} /><br />
        <MathText text={`Cilindro que la envuelve, área lateral ≈ 2 × 3,14 × ${r} × ${2 * r} = ${num(lateral)} cm²`} /><br />
        Media esfera (parte curva) = <strong>{num(half)} cm²</strong>
      </p>
      <Challenge goals={[
        { text: "Consigue una esfera cuya superficie sea 1017,36 cm².", met: sphere === 1017.36, hint: "Divide entre 4 × 3,14 y saca la raíz cuadrada." },
        { text: "Haz que el cilindro que envuelve a la esfera tenga un área lateral de 12,56 cm².", met: lateral === 12.56, hint: "Es igual a la superficie de la esfera: prueba con el radio más pequeño." },
        { text: "Haz que la superficie de la esfera quede entre 500 y 700 cm².", met: sphere > 500 && sphere < 700, hint: "Prueba radios entre 6 y 8." },
      ]} />
    </>
  );
}

const VARIABLES = [
  { key: "hermanos", name: "Número de hermanos", kind: "discreta", example: "2 hermanos; no existe 2,5", table: "una fila por valor (0, 1, 2, 3…)" },
  { key: "goles", name: "Goles por partido", kind: "discreta", example: "3 goles; no existe 2,4 goles", table: "una fila por valor (0, 1, 2, 3…)" },
  { key: "estatura", name: "Estatura", kind: "continua", example: "1,63 m, 1,634 m, 1,6341 m…", table: "intervalos, como [1,50 − 1,55>" },
  { key: "tiempo", name: "Tiempo en una carrera", kind: "continua", example: "12,4 s, 12,43 s, 12,431 s…", table: "intervalos, como [12 − 14>" },
  { key: "color", name: "Color favorito", kind: "cualitativa", example: "azul, verde, rojo…", table: "una fila por categoría" },
  { key: "peso", name: "Peso de una mochila", kind: "continua", example: "4,2 kg, 4,25 kg, 4,253 kg…", table: "intervalos, como [4 − 5>" },
] as const;

/** Clasificar una variable como cualitativa, discreta o continua y la tabla que le corresponde. */
export function VariableTypeVisual({ id }: { id: string }) {
  const [key, setKey] = useState("hermanos");
  const [n, setN] = useState(30);
  const chosen = VARIABLES.find((x) => x.key === key) ?? VARIABLES[0];
  const numeric = chosen.kind !== "cualitativa";
  return (
    <>
      <Toggle label="Variable" value={key} onChange={setKey} options={VARIABLES.map((x) => [x.key, x.name] as [string, string])} />
      <Slider id={`${id}-n`} label="Estudiantes encuestados" value={n} min={10} max={100} step={5} onChange={setN} />
      <dl className="grid gap-2 rounded-lg bg-slate-950 p-3 text-sm sm:grid-cols-2" aria-live="polite">
        <div><dt className="text-slate-400">Tipo</dt><dd className="font-bold">{numeric ? `Cuantitativa ${chosen.kind}` : "Cualitativa"}</dd></div>
        <div><dt className="text-slate-400">¿Se cuenta o se mide?</dt><dd className="font-bold">{chosen.kind === "discreta" ? "Se cuenta" : chosen.kind === "continua" ? "Se mide" : "Se describe"}</dd></div>
        <div><dt className="text-slate-400">Valores posibles</dt><dd className="font-bold">{chosen.example}</dd></div>
        <div><dt className="text-slate-400">Tabla que conviene</dt><dd className="font-bold">{chosen.table}</dd></div>
      </dl>
      <p className="text-sm font-semibold tabular-nums">
        {chosen.kind === "continua"
          ? `Con ${n} datos medidos, casi todos distintos, una fila por valor daría unas ${n} filas con frecuencia 1. En intervalos bastan unos ${Math.round(Math.sqrt(n))}.`
          : chosen.kind === "discreta"
            ? `Con ${n} datos, los valores posibles son pocos (0, 1, 2, 3…): una fila por valor resume bien los ${n} datos.`
            : `Con ${n} datos, hay una fila por cada categoría, sin importar cuántos datos sean.`}
      </p>
      <Challenge goals={[
        { text: "Elige una variable continua.", met: chosen.kind === "continua", hint: "Busca una que se mida y admita decimales con sentido." },
        { text: "Elige una variable cualitativa.", met: chosen.kind === "cualitativa", hint: "Es la que no tiene números." },
        { text: "Elige una variable discreta distinta de «Número de hermanos».", met: chosen.kind === "discreta" && chosen.key !== "hermanos", hint: "Mira cuáles se cuentan." },
      ]} />
    </>
  );
}
