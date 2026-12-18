export const admin = {
  dashboardAdmin: {
    title: "Resumen de Administrador",
    subtitle: "PayMyLoan.ai · {date}",
    systemStatus: "Todos los sistemas operacionales",
    kpi: {
      activeDeals: "Tratos activos",
      totalFunded: "Total fondeado",
      mrr: "MRR",
      pendingVerif: "Reportes pendientes",
      latePayments: "Pagos atrasados",
      thisWeek: "+{n} esta semana",
      allTime: "Histórico",
      thisMonth: "+${n} este mes",
      awaitingReview: "Esperando revisión",
      actionNeeded: "Acción requerida"
    },
    revenue: {
      title: "Ingresos este mes",
      sub: "Suscripciones + tarifas de cierre + comisión de interés",
      subscriptions: "Suscripciones",
      closingFees: "Tarifas de cierre",
      interestShare: "Comisión de interés",
      affiliatePayouts: "Pagos a afiliados",
      netRevenue: "Ingreso neto"
    },
    tables: {
      activeDeals: "Tratos activos",
      recentSignups: "Registros recientes",
      viewAll: "Ver todos",
      viewAllUsers: "Ver todos los usuarios",
      property: "Propiedad",
      loan: "Préstamo",
      status: "Estado",
      nextPayment: "Próximo pago",
      name: "Nombre",
      type: "Tipo",
      signedUp: "Registro",
      verified: "Verificado",
      deals: "Tratos",
      revenue: "Ingresos",
      pillActive: "Activo",
      pillPending: "Pendiente",
      pillLate: "{n} días atrasado",
      pillClosed: "Cerrado"
    },
    actions: {
      title: "Requiere atención",
      clearAll: "Limpiar todo",
      today: "Hoy",
      items: [
        { text: "— {n} días de atraso. Enviar alerta al prestamista." },
        { text: "— entidades de prestamistas esperando revisión." },
        { text: "— cierre pendiente, tarifa PML aun no confirmada." },
        { text: "— ${n} en cola para el {date}. Confirmar cuentas bancarias." },
        { text: "— esperando aprobación del prestamista en {n} propiedades." }
      ]
    },
    drawer: { tabLabel: "Abrir menú", openAria: "Abrir el menú de navegación", closeAria: "Cerrar el menú de navegación", drawerTitle: "Menú", navAria: "Navegación de administración" },
    nav: {
      sectionPlatform: "Plataforma",
      sectionBusiness: "Negocio",
      sectionSystem: "Sistema",
      overview: "Resumen",
      allDeals: "Todos los Tratos",
      lenders: "Prestamistas",
      borrowers: "Prestatarios",
      revenue: "Ingresos",
      payments: "Centro de Pagos",
      affiliates: "Afiliados",
      verifications: "Reportes de perfil del prestatario",
      rehabValidation: "Remodelaciones",
      promoCodes: "Códigos promo",
      catalog: "Catálogo",
      auditLogs: "Auditoría",
      settings: "Configuración"
    },
    views: {
      allDeals: { title: "Todos los Tratos", subtitle: "Listado completo de contratos activos, en mora y cerrados." },
      lenders: { title: "Prestamistas", subtitle: "Directorio de inversores y sus entidades.", searchPlaceholder: "Buscar por nombre, correo o empresa...", companies: "Empresas", detailTitle: "Ficha del prestamista", close: "Cerrar", borrowers: "Deudores", activeContracts: "Contratos activos", noCompanies: "Este prestamista aún no tiene empresas.", active: "Activa", suspended: "Suspendida", openToDeals: "Acepta nuevos tratos", closedToDeals: "No acepta nuevos tratos", notFound: "No se encontró el prestamista (puede haber sido eliminado).", addCompany: "Agregar empresa", editCompany: "Editar empresa", deleteCompanyConfirm: "¿Eliminar la empresa {name}? Sus datos se conservan, pero deja de operar. No se puede si tiene contratos activos.", errorEinTaken: "Este EIN ya lo usa otra empresa.", errorActiveContracts: "No se puede eliminar: la empresa tiene contratos activos o en mora.", errorCompanyNotFound: "La empresa ya no existe; recarga la ficha.", form: { companyName: "Nombre de la empresa", contactPhone: "Teléfono de contacto", contactEmail: "Correo de contacto", addressLine1: "Dirección", addressLine2: "Dirección (línea 2)", city: "Ciudad", state: "Estado", postalCode: "C.P.", einHint: "Formato XX-XXXXXXX", stateHint: "2 letras, ej. TX", optionalHint: "Teléfono y dirección (línea 2) no se pueden dejar vacíos si ya tienen valor: vacío = sin cambio." } },
      borrowers: { title: "Prestatarios", subtitle: "Directorio de clientes y su estado de verificación." },
      revenue: { title: "Ingresos", subtitle: "Métricas de facturación y pagos." },
      affiliates: { title: "Afiliados", subtitle: "Gestión de referidos y pagos a afiliados." },
      rehabReview: { title: "Validación de remodelación", subtitle: "Solicitudes publicadas: confirma si el costo estimado de remodelación es correcto. No bloquea el trato.", table: { property: "Propiedad", borrower: "Prestatario", rehab: "Remodelación", documents: "Documentos", result: "Validación" }, pending: "Sin validar", correct: "Correcto", incorrect: "Incorrecto", viewDocs: "Ver documentos", noDocs: "Sin documentos", empty: "No hay solicitudes publicadas." },
      verifications: { title: "Reportes de perfil del prestatario", subtitle: "Solicitudes de identidad y entidades pendientes.", statuses: { PENDING: "Pendientes", APPROVED: "Aprobadas", REJECTED: "Rechazadas" }, table: { entity: "Entidad", type: "Tipo", role: "Rol", submittedBy: "Solicitante", date: "Fecha", actions: "Acciones" }, approve: "Aprobar", reject: "Rechazar", approveConfirm: "¿Aprobar la verificación de {name}?", rejectPrompt: "Motivo del rechazo de {name} (lo verá el solicitante):", reasonLabel: "Motivo:", alreadyReviewed: "Otro administrador ya revisó esta solicitud. Se actualizó la lista.", empty: "No hay solicitudes en este estado." },
      promoCodes: { title: "Códigos promo", subtitle: "Administración de descuentos y cupones." },
      catalog: { title: "Catálogo", subtitle: "Gestión de productos, suscripciones y cupones." },
      auditLogs: { title: "Auditoría", subtitle: "Historial completo de acciones y eventos del sistema." },
      settings: { title: "Configuración", subtitle: "Tu perfil y la seguridad de tu cuenta.", profileTitle: "Mi perfil", saved: "Cambios guardados.", currentPassword: "Contraseña actual", wrongPassword: "La contraseña no es correcta.", emailChangeWarning: "Al cambiar el correo se cerrarán todas tus sesiones y tendrás que volver a entrar.", securityTitle: "Seguridad de la cuenta", twoFactor: "Verificación en dos pasos (2FA)", enabled: "Activa", disabled: "Inactiva", disable2fa: "Desactivar 2FA", regenerateCodes: "Regenerar códigos de recuperación", disableHelp: "Para desactivar 2FA confirma tu contraseña y un código de tu app autenticadora. Se borran también tus códigos de recuperación.", regenHelp: "Los códigos anteriores dejarán de funcionar. Confirma tu contraseña y un código de tu app autenticadora.", password: "Contraseña", code: "Código de 6 dígitos", wrongPasswordOrCode: "La contraseña o el código no son correctos.", newCodesHelp: "Tus nuevos códigos de recuperación. Guárdalos ahora: no se volverán a mostrar.", savedCodes: "Ya los guardé", logoutAll: "Cerrar todas las sesiones", logoutAllHelp: "Cierra la sesión en todos tus dispositivos, incluido este.", logoutAllConfirm: "¿Cerrar la sesión en todos tus dispositivos? Tendrás que volver a entrar." },
      placeholder: { subtitle: "Esta vista estará disponible próximamente." }
    },
    loading: "Cargando panel...",
    errorAuth: "Sesión inválida.",
    errorFetch: "Error al cargar datos del administrador.",
    errorNetwork: "Error de red"
  },

  adminUsersList: { title: "Usuarios del sistema", subtitle: "Directorio de administradores, prestamistas y prestatarios.", table: { name: "Nombre", type: "Tipo", email: "Correo electrónico", phone: "Teléfono", role: "Rol", status: "Estado", actions: "Acciones", signedUp: "Registro" }, back: "Volver al panel", addUserBtn: "Agregar Usuario", loading: "Cargando usuarios...", empty: "No hay usuarios registrados.", errorAuth: "No tienes permisos de administrador o tu sesión expiró.", errorFetch: "Error al obtener usuarios.", errorNetwork: "Error de red desconocido", active: "Activo", inactive: "Inactivo", na: "N/D", activate: "Activar", deactivate: "Desactivar", errorTwoFactor: "Debes activar la verificación en dos pasos (2FA) en tu cuenta para realizar esta acción. Al activarlo, vuelve a intentarlo.", enable2fa: "Activar 2FA", tempPwTitle: "Cuenta activada", tempPwDesc: "Contraseña temporal para", tempPwEmailSent: "También se envió por correo. Cópiala ahora: no se volverá a mostrar.", tempPwEmailFailed: "No se pudo enviar el correo. Cópiala y compártela ahora: no se volverá a mostrar.", close: "Entendido", edit: "Editar", editTitle: "Editar usuario", save: "Guardar", cancel: "Cancelar", phoneHint: "Exactamente 10 dígitos. Si lo dejas vacío, no se modifica.", errorEmailTaken: "Este correo ya lo usa otro usuario.", delete: "Eliminar", deleteConfirm: "¿Eliminar a {name}? Dejará de aparecer en los listados y no podrá iniciar sesión. Su historial (préstamos, documentos, auditoría) se conserva.", allRoles: "Todos los roles", searchPlaceholder: "Buscar por nombre, correo o teléfono...", roles: { ADMIN: "Administrador", LENDER: "Prestamista", BORROWER: "Prestatario", BOOKKEEPER: "Contador", INSURANCE_COMPANY: "Aseguradora" } },

  adminAddUser: { title: "Crear Usuario", subtitle: "Da de alta a un administrador, prestamista, prestatario, contador o aseguradora.", roleLabel: "Rol en la plataforma", roles: { admin: "Administrador", lender: "Prestamista", borrower: "Prestatario", bookkeeper: "Contador", insurance: "Aseguradora" }, nameLabel: "Nombre completo", namePh: "Ej. Jane Doe", emailLabel: "Correo electrónico", emailPh: "correo@ejemplo.com", phoneLabel: "Teléfono", phonePh: "Ej. 555 123 4567", submit: "Registrar cuenta", back: "Volver al panel", submitting: "Registrando...", phoneHint: "Debe tener exactamente 10 dígitos (opcional).", errorFetch: "Error al crear el usuario.", errorNetwork: "Error de red desconocido", successTitle: "¡Usuario creado exitosamente!", successDesc1: "Se ha registrado la cuenta para", successTempPw: "Contraseña temporal generada:", successCreateAnother: "Crear otro", successViewList: "Ver listado" },

  auditLogs: { searchPlaceholder: "Acción exacta, ej. CONTRACT_CREATED", allEntities: "Todas las entidades", system: "Sistema", totalRecords: "Total de registros:", dateHour: "Fecha / Hora", actor: "Actor", action: "Acción", entity: "Entidad", metadata: "Detalle", filtersNote: "Filtra por acción y entidad exactas. El rango de fechas y el rol del actor todavía no los filtra el back.", noRecords: "No se encontraron registros de auditoría.", page: "Página", of: "de", prev: "Anterior", next: "Siguiente" },

  catalog: {
    title: "Catálogo de productos",
    createBtn: "Crear producto",
    tabs: { allProducts: "Todos los productos", promoCodes: "Códigos promo" },
    filters: { all: "Todos", active: "Activos", archived: "Archivados", search: "Buscar productos..." },
    table: {
      name: "Nombre", updated: "Actualizado", category: "Categoría", pricing: "Precio", affiliateCommission: "Comisión de afiliado", created: "Creado", status: "Estado"
    },
    yes: "Sí",
    no: "No",
    empty: { title: "Todavía no hay productos", /* El catálogo de productos aún no está conectado a la API. */ desc: "Los productos aparecerán aquí cuando el catálogo esté disponible." }
  },
};
