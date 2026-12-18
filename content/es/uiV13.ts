/** Portal del prestamista v1.13. Lo que no tiene endpoint se marca Próximamente. */
export const uiV13 = {
  planChip: "Sin costo mensual actual",
  comingSoon: "Próximamente",
  lendyTitle: "Lista de Lendy",
  lendyItems: [
    "Revisa el trato antes de ofertar.",
    "La calle y el nombre siguen ocultos hasta que ambos firmen.",
    "Puedes ofertar y verificarte después.",
  ],
  todoTitle: "Por hacer",
  todos: [
    { label: "Identidad del prestamista", href: "/lenderDashboard/verification" },
    { label: "Caja de préstamos", href: "/lenderDashboard/preferences" },
    { label: "Entidad y banco ACH", href: "/lenderDashboard/entities" },
    { label: "Firmar carta de compromiso", href: "/lenderDashboard/offers-sent" },
    { label: "Calendario", href: "/lenderDashboard/settings#calendar" },
    { label: "Responder un pitch", href: "/lenderDashboard/browse-deals" },
  ],
  cards: {
    entities: "Entidades de préstamo",
    identity: "Identidad del prestamista",
    pitched: "Tratos presentados",
    borrowers: "Tus prestatarios",
    payments: "Pagos",
    refi: "Ofertas de refi a 45 días",
    docs: "Subir documentos de cierre y transferencia",
    earn: "Gana 40%",
    week: "Esta semana",
    // Este dato todavía no llega del servidor.
    empty: "Próximamente.",
    open: "Abrir",
  },
  documents: {
    title: "Documentos",
    // La lista de abajo usa los documentos que el API ya devuelve; si no hay, queda vacía.
    sub: "Sube y etiqueta archivos del préstamo.",
    empty: "No hay documentos todavía.",
    label: "Etiqueta",
    upload: "Elegir archivos",
    save: "Guardar",
    // El portal del prestamista todavía no tiene endpoint para subir y etiquetar.
    notSaved: "Próximamente.",
  },
  support: {
    title: "Soporte",
    askFirst: "Pregúntale a Lendy primero",
    topic: "Tema",
    topics: ["Ofertas", "Dinero que entra", "Carta de compromiso", "Otra cosa"],
    body: "Qué pasó",
    submit: "Enviar ticket",
    // El ticket no se envía: no hay endpoint.
    soon: "Próximamente.",
  },
  faq: {
    title: "Pregúntale a Lendy",
    // El chat con IA todavía no está.
    sub: "Respuestas cortas del portal.",
    // El chat con IA no está conectado.
    chat: "Próximamente.",
    items: [
      { q: "¿Cuánto pago al mes?", a: "Sin costo mensual actual." },
      { q: "¿Puedo ofertar sin estar verificado?", a: "Sí. Envías la oferta y después subes comprobante de fondos y documentos de la entidad." },
      { q: "¿Cuándo veo el nombre del prestatario?", a: "Cuando ambos hayan firmado. Antes ves el número de trato." },
    ],
  },
  invite: {
    title: "Invitar a un prestatario",
    email: "Correo del prestatario",
    send: "Enviar invitación",
    // El correo de invitación no se envía: no hay endpoint.
    soon: "Próximamente.",
  },
  settings: {
    invitedTitle: "Personas invitadas",
    // No hay endpoint de invitados.
    invitedEmpty: "Solo el dueño de la cuenta puede ofertar, firmar o cambiar el banco.",
    alertsTitle: "Alertas",
    // Estas alertas se quedan en este navegador. El servidor todavía no las guarda.
    alertsNote: "",
    alerts: [
      "Pitches",
      "Dinero que entra",
      "Solicitudes de liquidación",
      "Confirmar liquidación / pagado",
      "Autopay activo",
      "Autopay cancelado",
      "Pago atrasado",
      "Vencimiento a 60 días",
      "Solicitud de prórroga",
      "Firmar carta de compromiso",
      "Ofertas de refi a 45 días",
    ],
    calendar: "Sincronizar calendario",
    // La sincronización de calendario no está conectada.
    calendarSoon: "Próximamente.",
    identity: "Identidad del prestamista",
  },
  loans: {
    headsUp: "Aviso: faltan 60 días o menos para el vencimiento.",
    uploadPayoff: "Subir estado de liquidación",
    confirm: "Confirmar liquidación recibida",
    // Confirmar la liquidación todavía no cambia el préstamo en el servidor.
    confirmSoon: "Próximamente.",
    extTitle: "Solicitud de prórroga",
    approve: "Aprobar prórroga",
    decline: "Rechazar prórroga",
    // Aprobar o rechazar usa solo los términos de la carta y todavía no se guarda.
    extSoon: "Próximamente.",
    extPlaceholders: "Largo, tarifa y tasa de la prórroga: [EXTENSION LENGTH] [EXTENSION FEE] [RATE DURING EXTENSION].",
  },
  payments: {
    byBank: "Agrupado por banco de pago",
    // El API de pagos no trae el banco, así que no se puede agrupar.
    bankMissing: "Próximamente.",
    csv: "Exportar CSV",
    csvEmpty: "No hay filas para exportar.",
    tabs: { scheduled: "Programados", payoff: "Liquidación por vencer", settled: "Liquidados" },
    // Esta pestaña no tiene datos del servidor.
    tabEmpty: "Próximamente.",
  },
  contacts: {
    prospects: "Prospectos",
    coLenders: "Coprestamistas / DSCR",
    prospectNote: "Un prospecto sin firmar se muestra como número de trato, sin correo ni teléfono.",
    // No hay endpoint de coprestamistas.
    coEmpty: "Próximamente.",
    call: "Llamar",
    eoi: "Pedir EOI",
    share: "Compartir trato",
    // Llamar, pedir EOI y compartir trato no están conectados.
    actionSoon: "Próximamente.",
  },
  messages: {
    anon: "Hasta que ambos firmen, el hilo es el número de trato. No se muestran teléfono ni correo.",
  },
  notifications: {
    // Los tipos nuevos (pitch, dinero que entra, liquidación, autopay, atraso, 60 días, prórroga, firmar carta) aparecen cuando el servidor los manda. Aquí no se inventan.
    note: "",
  },
  affiliatesNote: "La comisión de 40% / 5% aplica solo al plan de {subPrice}/mes del prestatario, no al reporte de perfil ni a otras tarifas. El cálculo sigue en el panel de afiliados que ya existe.",
  // Próximamente si el API no trae esos campos.
    entitiesNote: "Cada entidad debe tener un banco de pago y un firmante por defecto.",
};
