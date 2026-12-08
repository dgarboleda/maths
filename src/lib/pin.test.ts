import { afterEach, describe, expect, test, vi } from "vitest";
import { accessKeyFromHash, deviceAccessLink, newAccessKey } from "./pin";

describe("enlace de acceso desde otro dispositivo", () => {
  test("la clave es aleatoria, base64url y de 43 caracteres", () => {
    const a = newAccessKey();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newAccessKey()).not.toBe(a);
  });

  test("la clave viaja en el fragmento y se recupera intacta", () => {
    const key = newAccessKey();
    const url = new URL(deviceAccessLink("https://maths.test", "padre-1", key));
    expect(url.pathname).toBe("/entrar/padre-1");
    expect(url.search).toBe("");
    expect(accessKeyFromHash(url.hash)).toBe(key);
  });

  test("un fragmento ausente o malformado no produce clave", () => {
    expect(accessKeyFromHash("")).toBeNull();
    expect(accessKeyFromHash("#k=corta")).toBeNull();
    expect(accessKeyFromHash("#otra=1")).toBeNull();
  });
});

describe("ensureDeviceAccessKey", () => {
  test("devuelve la clave guardada sin escribir", async () => {
    const stored = "a".repeat(43);
    const setDoc = vi.fn();
    vi.doMock("./firebase", () => ({
      getFirebase: async () => ({
        db: {},
        firestore: { doc: () => ({}), getDoc: async () => ({ data: () => ({ deviceAccessKey: stored }) }), setDoc },
      }),
      getFirebaseFunctions: vi.fn(),
    }));
    vi.resetModules();
    const { ensureDeviceAccessKey } = await import("./pin");
    expect(await ensureDeviceAccessKey("p1")).toBe(stored);
    expect(setDoc).not.toHaveBeenCalled();
  });

  test("crea y guarda una clave nueva si no existe", async () => {
    const setDoc = vi.fn();
    vi.doMock("./firebase", () => ({
      getFirebase: async () => ({
        db: {},
        firestore: { doc: () => ({}), getDoc: async () => ({ data: () => ({}) }), setDoc },
      }),
      getFirebaseFunctions: vi.fn(),
    }));
    vi.resetModules();
    const { ensureDeviceAccessKey } = await import("./pin");
    const key = await ensureDeviceAccessKey("p1");
    expect(key).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(setDoc).toHaveBeenCalledWith({}, { deviceAccessKey: key }, { merge: true });
  });

  test("devuelve null si Firestore falla", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.doMock("./firebase", () => ({
      getFirebase: async () => {
        throw new Error("sin permiso");
      },
      getFirebaseFunctions: vi.fn(),
    }));
    vi.resetModules();
    const { ensureDeviceAccessKey } = await import("./pin");
    expect(await ensureDeviceAccessKey("p1")).toBeNull();
  });
});

afterEach(() => {
  vi.doUnmock("./firebase");
  vi.restoreAllMocks();
});
