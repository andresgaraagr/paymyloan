"use client";
import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

// Logica del menu lateral en telefono (< md): cajon fuera de pantalla con una pestana en el borde.
// Mismo comportamiento que los menus de borrower y lender (que conservan su copia en linea).
// Lo usan los layouts de admin y de afiliados.
const PHONE_QUERY = "(min-width: 48rem)"; // = breakpoint md de Tailwind; fuera de el, modo telefono
const EDGE_PX = 24; // franja del borde izquierdo donde empieza el gesto de abrir
const SWIPE_PX = 50; // desplazamiento horizontal minimo para contar como deslizar

function subscribePhone(cb: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useIsPhone() {
  return useSyncExternalStore(
    subscribePhone,
    () => !window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}

export function useDrawerSidebar() {
  const pathname = usePathname();
  const isPhone = useIsPhone();
  // "Abierto" se guarda atado a la ruta: al navegar (enlace, atras/adelante) se cierra solo.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = isPhone && openFor === pathname;
  const openDrawer = useCallback(() => setOpenFor(pathname), [pathname]);
  const closeDrawer = useCallback(() => setOpenFor(null), []);
  const tabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Foco: al abrir entra al cajon; al cerrar vuelve a la pestana.
  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
    else if (wasOpen.current) tabRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  // Bloquea el scroll del body mientras esta abierto.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // En telefono el borde izquierdo es zona de gesto del menu: evita que Chrome lo tome como "atras".
  useEffect(() => {
    if (!isPhone) return;
    const root = document.documentElement;
    const prev = root.style.overscrollBehaviorX;
    root.style.overscrollBehaviorX = "none";
    return () => { root.style.overscrollBehaviorX = prev; };
  }, [isPhone]);

  // Esc cierra.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDrawer(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeDrawer]);

  // Gestos: deslizar a la derecha desde el borde abre; deslizar a la izquierda cierra.
  useEffect(() => {
    if (!isPhone) return;
    let sx = 0, sy = 0, tracking = false;
    const start = (e: TouchEvent) => {
      const pt = e.touches[0];
      sx = pt.clientX; sy = pt.clientY;
      tracking = e.touches.length === 1 && (open || pt.clientX <= EDGE_PX);
    };
    const end = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const pt = e.changedTouches[0];
      const dx = pt.clientX - sx, dy = pt.clientY - sy;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (!open && dx > 0) openDrawer();
      else if (open && dx < 0) closeDrawer();
    };
    const cancel = () => { tracking = false; };
    document.addEventListener("touchstart", start, { passive: true });
    document.addEventListener("touchend", end, { passive: true });
    document.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", cancel);
    };
  }, [isPhone, open, openDrawer, closeDrawer]);

  return { open, openDrawer, closeDrawer, tabRef, closeRef };
}
