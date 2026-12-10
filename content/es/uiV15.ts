/** Bóveda del prestatario y CRM del prestamista (v1.15). Spec; sin datos inventados. */
export const uiV15 = {
  vault: {
    title: "Bóveda",
    sub: "Espacios reutilizables. El servidor todavía no guarda estos espacios ni sus fechas de vencimiento.",
    slots: [
      { id: "id", name: "Identificación" },
      { id: "entity", name: "Entidad" },
      { id: "track", name: "Historial" },
      { id: "liquidity", name: "Liquidez" },
    ],
    empty: "Vacío",
    expires: "Vence",
    stale: "Una liquidez vieja o un documento vencido se marca aquí cuando el API mande la fecha. Hoy no hay fecha.",
    pendingTitle: "Pendientes de la bóveda",
    pending: "Los cuatro espacios están vacíos hasta que exista el endpoint.",
    readiness: "Puntaje de preparación",
    readinessEmpty: "—",
    gate: "La puerta del pitch no se cierra con este puntaje: la regla sigue abierta y el servidor no lo calcula.",
    vom: "Historial de pagos (VOM) con firma PDF",
    plaid: "Liquidez con Plaid",
    notBuilt: "Próximamente. El proveedor de firma y Plaid no están conectados.",
  },
  crm: {
    title: "Ficha del contacto",
    permissions: "Permisos por trato",
    activity: "Actividad",
    requests: "Pedidos de documento",
    pipeline: "Pipeline",
    empty: "Próximamente. No hay endpoint de ficha, permisos, actividad ni pipeline.",
  },
  invite: "El enlace de invitación de esta pantalla todavía no es un token real. No se guarda un prestamista de prueba.",
};
