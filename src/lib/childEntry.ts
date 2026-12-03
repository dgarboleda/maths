const ENTRY_STORAGE_KEY = "maths:child-entry-path";
const ENTRY_PATH_PATTERN = /^\/entrar\/[^/?#]+#k=[A-Za-z0-9_-]{43}$/;

let pendingSignOutRedirect: string | null = null;

/**
 * Recuerda el enlace de entrada familiar (`/entrar/{parentId}#k=...`) solo
 * durante la pestaña actual (`sessionStorage`), para que en una tablet
 * compartida entre hermanos «Cambiar de usuario» pueda volver al selector de
 * perfiles sin pedir la contraseña del adulto. Nunca se persiste en
 * `localStorage` para no dejar la clave tras cerrar el navegador.
 */
export function saveChildEntryPath(parentId: string, accessKey: string): void {
  pendingSignOutRedirect = null;
  const path = `/entrar/${encodeURIComponent(parentId)}#k=${accessKey}`;
  if (!ENTRY_PATH_PATTERN.test(path)) return;
  try {
    window.sessionStorage.setItem(ENTRY_STORAGE_KEY, path);
  } catch {
    // Ignorar si sessionStorage no está disponible.
  }
}

export function readChildEntryPath(): string | null {
  try {
    const value = window.sessionStorage.getItem(ENTRY_STORAGE_KEY);
    return value && ENTRY_PATH_PATTERN.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function clearChildEntryPath(): void {
  pendingSignOutRedirect = null;
  try {
    window.sessionStorage.removeItem(ENTRY_STORAGE_KEY);
  } catch {
    // Ignorar si sessionStorage no está disponible.
  }
}

/**
 * Destino elegido al cerrar sesión voluntariamente desde una sesión infantil.
 * Evita que los efectos `if (!user) router.replace("/login")` sobreescriban
 * una vuelta intencionada a `/entrar/{parentId}#k=...`.
 */
export function setPendingSignOutRedirect(path: string | null): void {
  pendingSignOutRedirect = path;
}

export function getPendingSignOutRedirect(): string | null {
  return pendingSignOutRedirect;
}
