import { test, expect, chromium } from "@playwright/test";
import { createServer } from "node:net";
import { mkdir, writeFile, rm } from "node:fs/promises";
import lighthouse from "lighthouse";
import budgets from "./budgets.json";
import { registrarPadre, crearHijo, entrarAlPerfil, entrarComoFamilia, idDeHijo, sembrarNivelConTerminal, sembrarClasesTerminadas } from "../e2e/utilidades";

/**
 * En CI las cinco auditorías se reparten en dos runners con `PERF_GRUPO`
 * (cada una tarda ~1 min). Sin la variable, como en `npm run perf` local, se
 * auditan todas. Cada grupo crea su propia sesión real.
 */
const GRUPOS: Record<string, readonly (keyof typeof budgets)[]> = {
  "1": ["login", "aprendizaje", "aventura"],
  "2": ["juego", "editor"],
};
// Una página con presupuesto pero sin grupo nunca se auditaría en CI.
const sinGrupo = Object.keys(budgets).filter((name) => !Object.values(GRUPOS).some((g) => g.includes(name as keyof typeof budgets)));
if (sinGrupo.length) throw new Error(`Presupuestos sin PERF_GRUPO: ${sinGrupo.join(", ")}`);
const grupo = process.env.PERF_GRUPO;
if (grupo && !GRUPOS[grupo]) throw new Error(`PERF_GRUPO desconocido: ${grupo}`);
const toca = (name: keyof typeof budgets) => !grupo || GRUPOS[grupo].includes(name);

/**
 * Los presupuestos miden el código propio: se excluyen los chunks del SDK de
 * Firebase (los que registran un paquete `@firebase/…`). Su peso es fijo por
 * versión, y el de Functions solo entra en la medición si una llamada al
 * servidor ocurre durante la auditoría, lo que hacía variar el resultado.
 * Para que la exclusión no esconda crecimiento, el SDK tiene su propio tope.
 */
const FIREBASE_SDK = /["']@firebase\/[a-z-]+["']/;
const FIREBASE_MAX_BYTES = 230_000;
const firebaseChunks = new Map<string, boolean>();
async function isFirebaseChunk(url: string) {
  if (!firebaseChunks.has(url)) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`No se pudo leer ${url}: ${response.status}`);
    firebaseChunks.set(url, FIREBASE_SDK.test(await response.text()));
  }
  return firebaseChunks.get(url)!;
}

test("presupuesto de producción: login, clase, aventura, nivel y editor con sesión real", async ({ baseURL }, testInfo) => {
  test.setTimeout(420_000);
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = (probe.address() as { port: number }).port;
  await new Promise<void>((resolve, reject) => probe.close((error) => error ? reject(error) : resolve()));
  const profileDir = testInfo.outputPath("chrome-profile");
  const context = await chromium.launchPersistentContext(profileDir, {
    headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH, baseURL,
    args: [`--remote-debugging-port=${port}`], viewport: { width: 1350, height: 940 },
  });
  try {
    const page = context.pages()[0];
    async function audit(name: keyof typeof budgets, route: string) {
      const url = new URL(route, baseURL).href;
      await page.screenshot({ path: testInfo.outputPath(`${name}.png`), fullPage: true });
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.clearBrowserCache");
      await cdp.detach();
      const result = await lighthouse(url, {
        port, output: "json", onlyCategories: ["performance", "accessibility"],
        disableStorageReset: true, formFactor: "desktop",
        screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
      });
      if (!result) throw new Error("Lighthouse no devolvió un informe.");
      await mkdir("performance-reports/lighthouse", { recursive: true });
      await writeFile(`performance-reports/lighthouse/${name}.json`, JSON.stringify(result.lhr, null, 2));
      await testInfo.attach(`lighthouse-${name}.json`, { body: JSON.stringify(result.lhr), contentType: "application/json" });
      expect(new URL(result.lhr.finalDisplayedUrl).pathname).toBe(route);
      expect(result.lhr.runtimeError).toBeUndefined();
      const details = result.lhr.audits["resource-summary"].details;
      if (details?.type !== "table") throw new Error("Falta el resumen de recursos de Lighthouse.");
      const requests = result.lhr.audits["network-requests"].details;
      if (requests?.type !== "table") throw new Error("Faltan las peticiones de red de Lighthouse.");
      let firebase = 0;
      for (const item of requests.items) {
        const url = String(item.url ?? "");
        if (item.resourceType !== "Script" || !url.includes("/_next/static/chunks/")) continue;
        if (await isFirebaseChunk(url)) firebase += Number(item.transferSize ?? 0);
      }
      const size = (type: string) => {
        const value = details.items.find((item) => item.resourceType === type)?.transferSize;
        const bytes = typeof value === "number" ? value : 0;
        return type === "script" || type === "total" ? bytes - firebase : bytes;
      };
      console.log(`${name}: JS ${size("script")} B; total ${size("total")} B; SDK de Firebase excluido ${firebase} B; accesibilidad ${result.lhr.categories.accessibility.score}`);
      expect(firebase, "chunks del SDK de Firebase").toBeGreaterThan(0);
      expect(firebase, "SDK de Firebase").toBeLessThanOrEqual(FIREBASE_MAX_BYTES);
      expect(size("script")).toBeGreaterThan(0);
      expect(size("script")).toBeLessThanOrEqual(budgets[name].scriptBytes);
      expect(size("total")).toBeLessThanOrEqual(budgets[name].totalBytes);
      expect(result.lhr.categories.accessibility.score).toBeGreaterThanOrEqual(budgets[name].accessibility);
    }
    await page.goto(new URL("/login", baseURL).href);
    if (toca("login")) await audit("login", "/login");
    const email = await registrarPadre(page);
    await crearHijo(page);
    await entrarAlPerfil(page, "Ana", "1234", email);
    const childId = idDeHijo(page);
    if (toca("aprendizaje")) {
      const lessonRoute = `/jugar/${childId}/aprende/fraccion-cantidad`;
      await page.goto(new URL(lessonRoute, baseURL).href);
      await expect(page.getByRole("heading", { name: "Busca cuánto vale una parte" })).toBeVisible();
      await audit("aprendizaje", lessonRoute);
    }
    if (toca("aventura")) {
      await sembrarClasesTerminadas(email, childId, ["fracciones-unidad", "fraccion-cantidad"]);
      const adventureRoute = `/jugar/${childId}/aventura/apagon`;
      await page.goto(new URL(adventureRoute, baseURL).href);
      await page.getByRole("button", { name: /Inspeccionar la central/ }).click();
      await expect(page.getByText(/Reserva disponible: 180/)).toBeVisible();
      await audit("aventura", adventureRoute);
    }
    if (toca("juego") || toca("editor")) {
      const { levelId } = await sembrarNivelConTerminal(email, "aritmetica-d1");
      if (toca("juego")) {
        const gameRoute = `/jugar/${childId}/nivel/${levelId}`;
        await page.goto(new URL(gameRoute, baseURL).href);
        await expect(page.getByText("Sala de prueba", { exact: true }).first()).toBeVisible();
        await audit("juego", gameRoute);
      }
      if (toca("editor")) {
        const editorRoute = `/panel/editor/${levelId}`;
        await entrarComoFamilia(page, email);
        await page.goto(new URL(editorRoute, baseURL).href);
        await expect(page.getByRole("textbox", { name: "Nombre del nivel" })).toBeVisible();
        await audit("editor", editorRoute);
      }
    }
  } finally {
    await context.close();
    await rm(profileDir, { recursive: true, force: true });
  }
});
