"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { UserRoundArrowLeft, UsersRound } from "lucide-react";
import { useAuth } from "@/lib/AuthProvider";
import { getFirebase } from "@/lib/firebase";
import {
  clearChildEntryPath,
  readChildEntryPath,
  setPendingSignOutRedirect,
} from "@/lib/childEntry";
import { useDialogFocus } from "@/components/world/useDialogFocus";

/**
 * Icono discreto para cambiar de usuario desde una sesión infantil
 * (`role === "child"`). En sesiones familiares `ProfilesLink` ya ofrece el
 * enlace a `/perfiles`, así que aquí no se duplica el control.
 *
 * Abre una confirmación breve para evitar cierres accidentales al tocar cerca
 * del contador de estrellas en móvil o tablet. Si el estudiante entró desde el
 * enlace familiar `/entrar/{parentId}#k=...` en esta misma pestaña, permite
 * volver directo a elegir otro perfil o iniciar con otra cuenta en `/login`.
 */
export function SwitchUserButton({
  variant = "default",
  className,
}: {
  variant?: "default" | "pill";
  className?: string;
}) {
  const { role } = useAuth();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  if (role !== "child") return null;

  const baseClass =
    variant === "pill"
      ? "group inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-300 transition-colors hover:border-cyan-300/45 hover:bg-slate-800/90 hover:text-cyan-200 focus-visible:border-cyan-300/50 focus-visible:text-cyan-200"
      : "group inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-cyan-300/35 hover:bg-cyan-300/10 hover:text-cyan-200 focus-visible:border-cyan-300/50 focus-visible:text-cyan-200";

  function handleClose() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cambiar de usuario"
        title="Cambiar de usuario"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={className ? `${baseClass} ${className}` : baseClass}
      >
        <UserRoundArrowLeft
          size={18}
          strokeWidth={1.9}
          aria-hidden="true"
          className="transition-transform group-hover:-translate-x-0.5"
        />
      </button>
      {open && <SwitchUserDialog onClose={handleClose} />}
    </>
  );
}

function SwitchUserDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entryPath] = useState<string | null>(() => readChildEntryPath());

  function safeClose() {
    if (!signingOut) onClose();
  }

  const { dialogRef, handleKeyDown } = useDialogFocus(safeClose, cancelRef);

  async function handleSwitch(destination: "login" | "profiles") {
    if (signingOut) return;
    setSigningOut(true);
    setError(null);
    const target = destination === "profiles" && entryPath ? entryPath : "/login";
    setPendingSignOutRedirect(target);
    try {
      const { auth } = await getFirebase();
      await signOut(auth);
      if (destination === "login") clearChildEntryPath();
      router.replace(target);
    } catch (err) {
      console.error("No se pudo cambiar de usuario", err);
      setPendingSignOutRedirect(null);
      setSigningOut(false);
      setError("No pudimos cerrar la sesión. Inténtalo de nuevo.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) safeClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="anim-rise w-full max-w-sm rounded-2xl border border-white/15 bg-slate-900/95 p-6 text-slate-100 shadow-2xl shadow-slate-950/70 focus:outline-none"
      >
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
            <UsersRound size={21} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg font-bold text-white">
              ¿Cambiar de usuario?
            </h2>
            <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {entryPath
                ? "Se cerrará tu sesión actual para elegir otro perfil. Tu avance queda guardado."
                : "Se cerrará tu sesión actual para entrar con otro perfil o con la cuenta familiar. Tu avance queda guardado."}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-950/40 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {entryPath ? (
            <>
              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleSwitch("profiles")}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-50"
              >
                {signingOut ? "Saliendo…" : "Elegir otro perfil"}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  ref={cancelRef}
                  type="button"
                  disabled={signingOut}
                  onClick={safeClose}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void handleSwitch("login")}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-semibold text-slate-300 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white disabled:opacity-50"
                >
                  Otra cuenta
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                ref={cancelRef}
                type="button"
                disabled={signingOut}
                onClick={safeClose}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleSwitch("login")}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-50"
              >
                {signingOut ? "Saliendo…" : "Cambiar de usuario"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
