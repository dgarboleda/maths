import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { SwitchUserButton } from "./SwitchUserButton";
import {
  clearChildEntryPath,
  getPendingSignOutRedirect,
  readChildEntryPath,
  saveChildEntryPath,
  setPendingSignOutRedirect,
} from "@/lib/childEntry";

const { useAuth, replace, signOut, authMock } = vi.hoisted(() => ({
  useAuth: vi.fn(),
  replace: vi.fn(),
  signOut: vi.fn(),
  authMock: { name: "mock-auth" },
}));

vi.mock("@/lib/AuthProvider", () => ({ useAuth }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));
vi.mock("firebase/auth", () => ({
  signOut: (...args: unknown[]) => signOut(...args),
}));
vi.mock("@/lib/firebase", () => ({
  getFirebase: async () => ({ auth: authMock }),
}));

const VALID_KEY = "k".repeat(43);

describe("SwitchUserButton", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    setPendingSignOutRedirect(null);
    signOut.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    setPendingSignOutRedirect(null);
  });

  test("solo se muestra en sesiones infantiles", () => {
    useAuth.mockReturnValue({ role: "parent" });
    const { rerender } = render(<SwitchUserButton />);
    expect(screen.queryByRole("button", { name: "Cambiar de usuario" })).toBeNull();

    useAuth.mockReturnValue({ role: null });
    rerender(<SwitchUserButton />);
    expect(screen.queryByRole("button", { name: "Cambiar de usuario" })).toBeNull();

    useAuth.mockReturnValue({ role: "child", childId: "ana" });
    rerender(<SwitchUserButton />);
    expect(screen.getByRole("button", { name: "Cambiar de usuario" })).toBeInTheDocument();
  });

  test("abre confirmación accesible, enfoca cancelar y vuelve al botón al cancelar", async () => {
    useAuth.mockReturnValue({ role: "child", childId: "ana" });
    const user = userEvent.setup();
    const { container } = render(<SwitchUserButton />);

    const trigger = screen.getByRole("button", { name: "Cambiar de usuario" });
    expect(await axe(container)).toHaveNoViolations();

    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "¿Cambiar de usuario?" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
    expect(signOut).not.toHaveBeenCalled();
  });

  test("cierra la sesión infantil y navega a /login cuando no hay enlace familiar en sesión", async () => {
    useAuth.mockReturnValue({ role: "child", childId: "ana" });
    const user = userEvent.setup();
    render(<SwitchUserButton />);

    await user.click(screen.getByRole("button", { name: "Cambiar de usuario" }));
    const dialog = screen.getByRole("dialog", { name: "¿Cambiar de usuario?" });
    await user.click(within(dialog).getByRole("button", { name: "Cambiar de usuario" }));

    expect(signOut).toHaveBeenCalledWith(authMock);
    expect(replace).toHaveBeenCalledWith("/login");
    expect(getPendingSignOutRedirect()).toBeNull();
  });

  test("con enlace familiar en sessionStorage permite volver a elegir otro perfil o usar otra cuenta", async () => {
    useAuth.mockReturnValue({ role: "child", childId: "ana" });
    saveChildEntryPath("padre-1", VALID_KEY);
    const expectedPath = `/entrar/padre-1#k=${VALID_KEY}`;
    const user = userEvent.setup();
    render(<SwitchUserButton />);

    await user.click(screen.getByRole("button", { name: "Cambiar de usuario" }));
    await user.click(screen.getByRole("button", { name: "Elegir otro perfil" }));

    expect(signOut).toHaveBeenCalledWith(authMock);
    expect(replace).toHaveBeenCalledWith(expectedPath);
    expect(getPendingSignOutRedirect()).toBe(expectedPath);
    expect(readChildEntryPath()).toBe(expectedPath);
  });

  test("«Otra cuenta» limpia el enlace familiar guardado y lleva a /login", async () => {
    useAuth.mockReturnValue({ role: "child", childId: "ana" });
    saveChildEntryPath("padre-1", VALID_KEY);
    const user = userEvent.setup();
    render(<SwitchUserButton />);

    await user.click(screen.getByRole("button", { name: "Cambiar de usuario" }));
    await user.click(screen.getByRole("button", { name: "Otra cuenta" }));

    expect(signOut).toHaveBeenCalledWith(authMock);
    expect(replace).toHaveBeenCalledWith("/login");
    expect(readChildEntryPath()).toBeNull();
  });

  test("si falla signOut muestra un aviso y permite reintentar", async () => {
    useAuth.mockReturnValue({ role: "child", childId: "ana" });
    signOut.mockRejectedValueOnce(new Error("network"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup();
    render(<SwitchUserButton />);

    await user.click(screen.getByRole("button", { name: "Cambiar de usuario" }));
    const dialog = screen.getByRole("dialog", { name: "¿Cambiar de usuario?" });
    await user.click(within(dialog).getByRole("button", { name: "Cambiar de usuario" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cerrar la sesión");
    expect(replace).not.toHaveBeenCalled();
    expect(getPendingSignOutRedirect()).toBeNull();

    clearChildEntryPath();
    errorSpy.mockRestore();
  });
});
