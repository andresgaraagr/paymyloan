export const borrower = {
  dashboardBorrower: {
    title: "Panel de Prestatario",
    subtitle: "Resumen de tus préstamos y tratos.",
    metrics: { totalOwed: "Total Adeudado", nextDue: "Próximo Vencimiento", properties: "Propiedades", pmlRating: "Calificación PML" },
    tabs: { needsFunding: "Necesitan Fondeo", approved: "Aprobados", funded: "Fondeados", completed: "Completados", paidOff: "Liquidados" },
    summaryCards: {
      entity: {
        title: "Resumen de Entidad",
        name: "Nombre de la Entidad",
        type: "Tipo de Entidad",
        ein: "EIN / RFC",
        state: "Estado de Formación",
        unverified: "Entidad no verificada"
      },
      businessScore: {
        title: "Puntaje de Negocio",
        deals: "Tratos cerrados",
        onTime: "Pagos a tiempo",
        volume: "Total pedido"
      },
      creditScore: {
        title: "Puntaje de Crédito",
        score: "Puntaje",
        status: "Estado",
        pending: "Pendiente"
      }
    },
    widgets: {
      education: {
        title: "Educación y Capacitación",
        sub: "Aprende mejores prácticas y estrategias."
      },
      refi: {
        title: "¿Listo para refinanciar?",
        sub: "Obtén una cotización en minutos."
      },
      insurance: {
        title: "¿Necesitas seguro?",
        sub: "Obtén una cotización al instante."
      }
    },
    trackerTitle: "Próximos Cierres",
    trackerEmpty: "No hay cierres próximos rastreados.",
    needFunding: "Necesitan Fondeo (Need Funding)",
    loanApproved: "Aprobados por Prestamista",
    currentLoans: "Préstamos Actuales (Current Loans)",
    completedLoans: "Completados",
    emptyTable: "La tabla de préstamos en vivo se renderizará aquí.",
    emptyDocs: "Las cartas de compromiso y estados de liquidación generados aparecerán aquí.",
    tableHeaders: { property: "Propiedad", amount: "Monto / Saldo", rehabDrawn: "Rehab Retirado", lender: "Prestamista", rate: "Tasa", status: "Estado", date: "Fecha / Próx Pago", action: "Acción", history: "Historial" },
    actions: {
      pitchDeck: "Generar Pitch Deck",
      payoff: "Solicitar Liquidación",
      payments: "Gestionar Pagos",
      viewContracts: "Contratos",
      drawRequest: "Solicitar Retiro (Draw)",
      extensionRequest: "Solicitar Extensión",
      resolveLate: "Resolver Atraso",
      rateLender: "Calificar Prestamista"
    },
    loading: "Cargando dashboard...",
    memberSince: "Miembro desde {year}",
    paymentsEmpty: "No hay pagos en el calendario.",
    verifyAlert: "Verifica tu entidad para publicar.",
    verifyAction: "Verificar",
    reportNotStarted: "No iniciado",
    reportPending: "En revisión",
    reportApproved: "Verificada",
    reportRejected: "Rechazada",
    checklist: {
      heroPrefix: "Es hora de ",
      heroAccent: "arrancar.",
      title: "Por hacer",
      progress: "{done} de {total} completados",
      items: { deal: "Publica tu primer trato", entity: "Agrega tu entidad", bank: "Vincula tu banco", credit: "Puntaje de Crédito" },
      comingSoon: "Próximamente",
      statusDone: "Completado",
      statusPending: "Pendiente",
      contactsTitle: "Agrega contactos de título, seguro y contabilidad",
      contactsHint: "Agrégalos una vez. Úsalos en cada trato.",
      contacts: { title: "Compañía de títulos", insurance: "Agente de seguros", bookkeeper: "Contador" },
      addContact: "Agregar",
      mascotAlt: "Mascota"
    },
    errorAuth: "Sesión no válida o no iniciada.",
    errorFetch: "Error al cargar la información del dashboard",
    errorNetwork: "Error de red desconocido",
    lenderFallback: "Empresa Prestamista",
    emptyNeedFunding: "Sin solicitudes pendientes",
    emptyApproved: "Sin préstamos por aceptar",
    emptyActive: "Sin préstamos activos",
    emptyCompleted: "Sin préstamos completados",
    reviewCommitment: "REVISAR COMPROMISO",
    paidOff: "Liquidado:"
  },

  borrowerSidebar: {
    tabLabel: "Abrir menú",
    openAria: "Abrir el menú de navegación",
    closeAria: "Cerrar el menú de navegación",
    drawerTitle: "Menú",
    navAria: "Navegación del panel",
    subscription: "Suscripción",
    dashboard: "Dashboard",
    deals: "Tratos",
    contracts: "Contratos",
    notifications: "Notificaciones",
    messages: "Mensajes",
    contacts: "Contactos",
    payments: "Pagos",
    documents: "Documentos",
    affiliates: "Afiliados",
    entities: "Entidades",
    settings: "Configuración",
    postDeal: "+ Analizar y Publicar",
    inviteLender: "Invita a tu Prestamista",
    support: "Soporte",
    faqHelp: "Preguntas Frecuentes",
    subExpired: "Tu suscripción venció: solo puedes pagar tus deudas actuales. Suscríbete para pedir nuevos tratos.",
    subTrial: "Te quedan {n} días de prueba gratuita.",
    activateSub: "Activar suscripción"
  },

  feeAgreement: {
    docType: "Acuerdo de Tarifas del Prestatario",
    title: "Acuerdo de Tarifas del Prestatario",
    subtitle: "Este acuerdo se celebra al momento de publicar el trato en PayMyLoan.ai. No se deben tarifas al firmar. Todas las tarifas listadas se deben únicamente bajo los eventos descritos a continuación. Este documento autoriza a PayMyLoan.ai a cobrar las tarifas aplicables que se listan a continuación.",
    sections: { borrower: "Prestatario", platformFees: "Tarifas de la plataforma", auth: "Autorizacion", ack: "Reconocimientos del prestatario" },
    borrower: { entity: "Nombre de la entidad", sig: "Firmante", address: "Direccion de la propiedad", date: "Fecha del acuerdo", dealId: "ID del trato" },
    platformFees: {
      desc1: "Las siguientes tarifas aplican a los prestatarios que usan PayMyLoan.ai. Todas las tarifas se deben al ocurrir el evento descrito — no al momento de firmar este acuerdo.",
      desc2Pre: "Estas tarifas son cobradas por PayMyLoan.ai y son ",
      desc2Bold: "independientes de cualquier tarifa que cobre el prestamista.",
      desc2Post: "",
      table: { fee: "Tarifa", amount: "Monto", when: "Cuando se debe" },
      items: [
        { name: "Suscripcion mensual", amt: "{subPrice}/mes", when: "Mensual, iniciando al publicar el trato. Exenta si el prestatario tiene un codigo promocional valido o enlace de referido." },
        { name: "Tarifa del reporte de perfil del prestatario", amt: "{verifyFee} (única vez)", when: "Cuando un prestamista solicita tu reporte de perfil del prestatario y tú lo apruebas." },
        // Monto configurable ({platformFee}). Términos todavía dice 10% del interés mensual: no se borra hasta que Brenda firme el texto.
        // Texto legal pendiente. Decisión de producto del 20 nov; el abogado todavía no firma la redacción.
        { name: "Tarifa de plataforma", amt: "{platformFee} (única vez)", when: "Al firmar la primera carta de compromiso de un par prestatario–prestamista nuevo." },
      ],
      totalDue: "Total a pagar hoy",
      totalAmt: "$0",
      note: ""
    },
    auth: {
      desc1: "Al firmar este acuerdo, el prestatario autoriza a PayMyLoan.ai a:",
      items: [
        "1. Cobrar la suscripción mensual aplicable a partir de que se publique el trato (exenta con un código promocional válido o un enlace de referido)."
      ],
      desc2: "El prestatario reconoce que estas tarifas se divulgan en su totalidad y que no se debe ninguna tarifa al momento de esta firma."
    },
    ack: {
      items: [
        "Entiendo que una <strong>suscripcion de {subPrice}/mes</strong> comienza cuando publico mi trato. Esta tarifa es exenta si tengo un codigo promocional o enlace de referido.",
        "He leido y acepto los <strong>Terminos de Servicio</strong> y el <strong>Aviso de Privacidad</strong> de PayMyLoan.ai."
      ]
    },
    sig: {
      label: "Firma electronica del prestatario",
      esignedBy: "Firma electronica de",
      signedAt: "Firmado:",
      ipAndDoc: "IP: 68.105.xxx.xxx · ID del Documento:"
    },
    action: {
      note: "Este es un acuerdo legalmente vinculante bajo la Ley E-SIGN y UETA. Tu firma electronica tiene el mismo peso legal que una firma manuscrita. No se requiere pago ahora.",
      btn: "Firmar y publicar mi trato"
    },
    footer: {
      gen: "Generado por PayMyLoan.ai · ID del Documento:",
      legal: "PayMyLoan LLC · Construido para Main Street, No Wall Street · paymyloan.ai"
    }
  },

  counterOffer: {
    title: "Contraoferta",
    subtitle: "3802 University Cove — revisa los terminos y responde",
    deal: {
      requested: "solicitado",
      months: "meses",
      arv: "ARV",
      ltv: "LTV",
      rehab: "Rehab"
    },
    thread: {
      original: "Solicitud original",
      yourOffer: "Tu oferta",
      borrowerCounter: "Contraoferta del prestatario",
      awaiting: "Esperando tu respuesta",
      noChange: "Sin cambios",
      reqLower: "Solicito menor",
      reqHigher: "Solicito mayor",
      metHalfway: "Punto medio"
    },
    terms: {
      amount: "Monto",
      rate: "Tasa",
      term: "Plazo",
      points: "Puntos"
    },
    actions: {
      title: "Responder a la contraoferta de",
      sub: "acepta, rechaza o envia otra contraoferta.",
      accept: "Aceptar estos terminos",
      decline: "Rechazar",
      counter: "Enviar contraoferta",
      formTitle: "Enviar una contraoferta",
      noteLabel: "Nota al prestatario",
      notePh: "Explica tu contraoferta...",
      sendBtn: "Enviar contraoferta"
    }
  },

  managePayments: { title: "Gestión de Pagos", subtitle: "Revisa el calendario y el estado de pagos de tus préstamos activos.", upcomingTitle: "Calendario de Pagos", historyTitle: "Historial de Transacciones", back: "Volver al panel" },

  onboarding: {
    topSkip: "Omitir por ahora",
    title: "Configura tu cuenta",
    subtitle: "Completa tu perfil para publicar tratos y conectar con prestamistas. Puedes actualizar esto después en configuración.",
    roleBar: { signedInAs: "Conectado como", account: "cuenta", switchRole: "Cambiar rol" },
    alert: "Recomendamos agregar un método de verificación para que los prestamistas puedan confirmar tu identidad antes de enviar ofertas.",
    tabs: { verification: "Verificación", contact: "Contacto", banking: "Banco / ACH" },
    verification: { govId: "Identificación Oficial", govIdDesc: "Sube licencia o pasaporte. Requerido para fondeos mayores a $50K.", authApp: "App Autenticadora", authAppDesc: "Protege tu cuenta con un código temporal de Google Authenticator o similar.", phoneSms: "Teléfono / SMS", entityDocs: "Docs de Entidad / LLC", entityDocsDesc: "Sube tu acta constitutiva u operating agreement si operas bajo una LLC." },
    contact: { email: "Correo electrónico", phone: "Número de teléfono", mailing: "Dirección postal", mailingDesc: "Requerida para envíos de documentos de liquidación y copias físicas." },
    banking: { bankAcc: "Cuenta bancaria (ACH)", bankAccDesc: "Conecta tu cuenta para pagos mensuales automáticos. Requiere número de ruta y cuenta.", wireInst: "Instrucciones Wire (Solo prestamistas)", wireInstDesc: "Configura tu cuenta receptora para liquidaciones. Solo los últimos 4 dígitos aparecen en documentos." },
    badges: { moreSecure: "Más seguro", lessSecure: "Menos seguro", verified: "Verificado", notVerified: "Sin confirmar", pending: "Pendiente" },
    actions: { upload: "+ Subir", add: "+ Agregar", update: "Actualizar", connect: "+ Conectar", learnMore: "Saber más" },
    cta: "Ir al panel principal"
  },

  loanRequestActions: {
    publish: "Publicar",
    publishing: "Publicando...",
    published: "Trato publicado.",
  },

  submitDeal: {
    addressGuide: "Ej. 123 Main St, Springfield, IL. Incluye calle, número, ciudad y estado para mayor precisión.",
    mapAdjustTitle: "Ajuste de Mapa",
    mapAdjustDesc: "Arrastra el pin a la ubicación exacta si la búsqueda automática no fue precisa.",
    mapLoading: "Cargando mapa...",
    mapNotFound: "Ubicación no encontrada. Arrastra el pin a la posición correcta.",
    // Falta NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (reinicia npm run dev tras editar .env).
    mapMissingKey: "El mapa no está disponible.",
    mapPrompt: "Escribe la dirección completa y presiona \"Ver fachada\" para ver la fachada.",
    mapSearching: "Buscando dirección…",
    mapNoFacade: "No hay información de la fachada para esta dirección.",
    mapUnavailable: "Street View no está disponible para esta dirección.",
    mapAdjustHint: "Arrastra el pin o haz clic en la ubicación exacta de la propiedad.",
    mapCancel: "Cancelar",
    mapConfirm: "Confirmar ubicación",
    mapAdjustBtn: "Ajustar pin",
    selectedBadge: "{type} seleccionado",
    validation: {
      propertyRequired: "Completa dirección, ciudad, estado y código postal para continuar.",
      loanRequired: "Ingresa el precio de compra o el costo de remodelación para continuar."
    },
    title: "Publicar un trato",
    subtitle: "Publica tu solicitud de préstamo y deja que los prestamistas compitan por tu trato.",
    steps: ["Tipo de préstamo", "Propiedad", "Finanzas", "Revisión"],
    stepHint: "Paso {current} de {total} — {stepName}",
    loanType: {
      title: "Selecciona el tipo de préstamo",
      sub: "¿Qué tipo de financiamiento estás buscando?",
      bridge: "Préstamo Puente (Bridge)",
      bridgeSub: "Corto plazo, solo interés. Ideal para fix & flip.",
      slowFlip: "Slow Flip / Financiamiento",
      slowFlipSub: "Largo plazo, amortizado.",
      rental: "Renta a Largo Plazo",
      rentalSub: "Para propiedades estabilizadas."
    },
    property: {
      title: "Detalles de la propiedad",
      sub: "Cuéntanos sobre la propiedad que estás financiando.",
      address: "Dirección de la propiedad",
      addressPh: "Ej. 123 Main St, Memphis, TN",
      addressHint: "Por favor verifica los detalles de autocompletado y el ARV estimado que obtenemos de los registros públicos.",
      addressLookup: "Buscando...",
      addressSuccess: "Por favor verifica los detalles autocompletados desde registros públicos",
      addressFail: "No se pudo autocompletar — ingresa los detalles manualmente.",
      mapLimitTitle: "Límite de demostración alcanzado",
      mapLimitDesc: "Podrás visualizar otra propiedad en {time} segundos.",
      viewMapBtn: "Ver fachada",
      city: "Ciudad",
      state: "Estado",
      zip: "Código postal",
      propType: "Tipo de propiedad",
      propTypes: ["Residencial unifamiliar", "Multifamiliar (2-4 unidades)", "Multifamiliar (5+ unidades)", "Comercial", "Terreno"],
      occupancy: "Ocupación",
      occupancies: ["Vacante", "Ocupada por el dueño", "Ocupada por inquilino"],
      beds: "Recámaras",
      baths: "Baños",
      sqft: "Pies cuadrados",
      condition: "Condición de la propiedad",
      conditions: ["Necesita rehab total", "Trabajo ligero", "Lista para mudarse"],
      desc: "Breve descripción (opcional)",
      descPh: "Ej. Casa de 3/2 en zona céntrica. Techo nuevo..."
    },
    financials: {
      title: "Finanzas del préstamo",
      sub: "Tus números ayudan a los prestamistas a evaluar el trato rápidamente.",
      purchasePrice: "Precio de compra",
      loanAmount: "Monto solicitado",
      loanHint: "Se calcula solo: precio de compra + remodelación.",
      arv: "Valor estimado (ARV)",
      arvHint: "Valor estimado después de todas las reparaciones.",
      rehab: "Costo estimado de remodelación",
      desiredTerm: "Plazo deseado",
      terms: ["6 meses", "9 meses", "12 meses", "18 meses"],
      maxRate: "Tasa de interés máxima aceptada",
      maxRates: ["10%", "12%", "14%", "Cualquiera — mostrar todas"],
      ltvLabel: "Loan-to-value (LTV)",
      ltvHigh: "LTV Alto — algunos prestamistas podrían declinar. Considera aumentar el enganche.",
      ltvMod: "LTV Moderado. La mayoría considerarán esto.",
      ltvGood: "La mayoría prefiere un LTV menor a 70%. Estás en buena posición.",
      exitLabel: "Estrategia de salida",
      exits: ["Vender después de rehab", "Refinanciar (BRRRR)", "Rentar y mantener", "Financiamiento de dueño"]
    },
    exitCosts: {
      title: "Costos de la estrategia de salida",
      rentInput: "Renta mensual estimada",
      missing: {
        pending: "El cálculo de Refinanciar (BRRRR) todavía está pendiente.",
        arv: "Ingresa el valor estimado (ARV) para calcular.",
        rent: "Ingresa la renta mensual estimada para calcular."
      },
      rows: {
        sale: "Venta a valor de mercado (ARV)", purchase: "Precio de compra", rehab: "Remodelación", realtor: "Comisión de agente (6%)", netProfit: "Ganancia neta estimada",
        rent: "Renta mensual", taxes: "Impuestos mensuales (est.)", insurance: "Seguro mensual (est.)", admin: "Administración", maintenance: "Mantenimiento", netMonthly: "Flujo neto mensual", netAnnual: "Flujo neto anual",
        downPayment: "Enganche recibido", principalInterest: "Capital e interés mensual", servicing: "Tarifa de servicio", buyerPayment: "Pago mensual del comprador", totalYield: "Rendimiento total"
      },
      notes: [
        "No incluye intereses ni costos de cierre del préstamo.",
        "",
        "Impuestos 2% y seguro 0.5% del ARV al año; no incluye el pago del préstamo.",
        "Venta al ARV con $10,000 de enganche, 12% a 30 años. Impuestos 2% y seguro 0.5% del ARV al año."
      ]
    },
    liveCalc: {
      title: "Cálculo en vivo",
      purchase: "Precio de compra",
      loan: "Monto solicitado",
      rehab: "Ppto. Remodelación",
      arv: "Estimación ARV",
      ltv: "LTV (Préstamo ÷ ARV)",
      monthly: "Pago mensual est. @ {rate}",
      warning: "LTV superior al 75% — la mayoría de los prestamistas requieren reducir el préstamo o aumentar el capital aportado."
    },
    review: {
      visTitle: "Tu trato será visible para todos los prestamistas en la plataforma.",
      visSub: "Los prestamistas verán los detalles de tu trato, dirección y finanzas. Tu identidad personal nunca se muestra sin tu aprobación.",
      title: "Revisa tu trato",
      sub: "Confirma que todo se ve bien antes de publicar.",
      secType: "Tipo de préstamo",
      secProp: "Propiedad",
      secFin: "Finanzas",
      secBiz: "Tu negocio",
      edit: "Editar",
      type: "Tipo",
      term: "Plazo",
      address: "Dirección",
      condition: "Condición",
      ltv: "LTV",
      maxRate: "Tasa máxima",
      exitStrategy: "Estrategia de salida",
      entity: "Entidad",
      states: "Estados",
      verification: "Verificación",
      unverified: "Sin verificar",
      photosTitle: "Fotos y documentos (opcional)",
      processing: "Procesando...",
      btnPost: "Publicar mi trato",
      btnDraft: "Guardar borrador",
      postError: "Error al publicar el trato:",
      publishError: "Error al publicar",
      tooManyFiles: "Máximo 10 archivos entre fotos y documentos (tienes {n}).",
      createdNotPublished: "La solicitud se creó, pero no se publicó.",
      draftSavedFilesFailed: "El borrador se creó, pero los archivos no se subieron.",
      filesLaterPublished: "El trato se publicó, pero las fotos y los documentos no se pudieron subir. Podrás subirlos más tarde.",
      filesLaterDraft: "El borrador se guardó, pero las fotos y los documentos no se pudieron subir. Podrás subirlos más tarde.",
      savedState: "Ya guardado",
      publishedState: "Ya publicado",
      viewDeal: "Ver el trato",
      anotherDeal: "Crear otro trato",
      postNote: "Tu trato se publicará de inmediato. Los prestamistas serán notificados.\nPuedes editarlo o eliminarlo en cualquier momento desde tu panel."
    },
    ui: {
      title: "Arma tu Pitch Deck",
      stepLine: "Paso {current} de {total} · {stepName}",
      stepsLabel: "Pasos del Pitch Deck",
      stepDone: "completado",
      next: "Siguiente: {step}",
      guide: [
        { title: "Empieza por el tipo de préstamo.", line: "Cuéntame cómo piensas financiar este trato y luego buscamos la propiedad." },
        { title: "Démosle vida a la propiedad.", line: "Agrega la dirección y sus datos para que los prestamistas sepan qué están financiando." },
        { title: "Dejemos claros los números.", line: "Ingresa el precio, el préstamo y el ARV, y yo reviso tu LTV." },
        { title: "Tu Pitch Deck está listo.", line: "Revisa todo, agrega fotos y publícalo o guárdalo como borrador." }
      ],
      lendyAlt: "Lendy, tu guía de PML, señala el botón para seguir",
      demoFinal: { title: "Tu Pitch Deck está listo.", line: "Así verían los prestamistas tu trato. Regístrate para publicarlo de verdad o termina la demo." },
      lendyScoutAlt: "Lendy sentada en una banca con Scout, su perro, mientras revisas tu trato"
    },
    actions: { back: "← Atrás", continue: "Continuar →", review: "Revisar y publicar" }
  },

  payoff: { title: "Solicitud de Liquidación", requestBtn: "Solicitar Liquidación", expectedDate: "Fecha esperada de cierre", successAlert: "Solicitud enviada al prestamista.", processing: "Procesando...", errorFetch: "Error al procesar la solicitud", errorNetwork: "Error de red desconocido" },

  vetting: { title: "Aplicación y Verificación", subtitle: "Completa este proceso una sola vez para acceder a capital privado.", feeNotice: "Tarifa de aplicación (no reembolsable)", feeAmount: "{verifyFee}", form: { bankStatements: "Estados de Cuenta (Últimos 3 meses)", idUpload: "Identificación Oficial", submitAndPay: "Pagar {verifyFee} y Enviar", selectFile: "Seleccionar archivo", dealHistory: "Historial de Proyectos", dealHistoryDesc: "Ingresa hasta 5 direcciones de proyectos recientes.", addressLabel: "Dirección", addressPh: "Ej. 123 Main St, Austin, TX", addAddress: "+ Agregar otra dirección", consentCredit: "Autorizo a Dueño a Dueño LLC y sus prestamistas asociados a realizar una verificación de crédito (Credit Pull).", consentBackground: "Autorizo a Dueño a Dueño LLC a realizar una verificación de antecedentes (Background Check).", consentAlert: "Debes aceptar las verificaciones de crédito y antecedentes para continuar.", step: "Paso", of: "de", next: "Siguiente", back: "Atrás", saveAndContinueLater: "Guardar y continuar después", savedAlert: "Tu progreso ha sido guardado. Puedes regresar en cualquier momento." } },

  contacts: {
    title: "Directorio de Contactos",
    subtitle: "Prestamistas con los que tienes contratos o que han ofertado en tus tratos.",
    searchPlaceholder: "Buscar contactos...",
    empty: "No tienes contactos disponibles a n.",
    loading: "Cargando contactos...",
    messageBtn: "Enviar Mensaje",
    msgNotAllowed: "Mensajeria no disponible",
    roles: { lender: "Prestamista" },
    associatedDeals: "Tratos asociados",
    errorFetch: "Error al cargar los contactos."
  },
  borrowerOnboarding: {
    title: "Un paso antes de publicar",
    subtitle: "Cuentanos sobre tu negocio para que los prestamistas sepan con quien trabajan.\nToma unos 60 segundos.",
    steps: ["Cuenta", "Negocio", "Publicar trato"],
    step1: {
      tag: "Perfil del negocio",
      title: "Sobre tu entidad",
      sub: "Se usa para mostrar a los prestamistas quien esta detras del trato. No se requiere informacion personal en esta etapa.",
      entityName: "Nombre de la entidad",
      entityNamePh: "Ej. Memphis Realty LLC",
      entityType: "Tipo de entidad",
      entityTypeSelect: "Seleccionar",
      entityTypes: ["LLC", "Corporacion", "Land trust", "Nombre personal", "Otro"],
      ein: "RFC / EIN",
      einPh: "XX-XXXXXXX",
      states: "Estados en los que operas",
      statesPh: "Ej. TN, MS, AR",
      statesHint: "Ayuda a los prestamistas a encontrar tratos en su area.",
      experience: "Anos de experiencia en bienes raices",
      expSelect: "Seleccionar",
      exps: ["Menos de 1 ano", "1 - 3 anos", "3 - 5 anos", "5 - 10 anos", "10+ anos"],
      lockedNotice: {
        bold: "La verificacion de identidad es opcional por ahora.",
        text: " La direccion personal, fecha de nacimiento, RFC/SSN y una identificacion oficial solo son requeridos cuando un prestamista decida fondear tu trato."
      }
    },
    step2: {
      tag: "Listo para publicar",
      title: "Tu perfil esta listo",
      sub: "Esto es lo que veran los prestamistas. Ya puedes publicar tu primer trato.",
      reviewTitle: "Negocio",
      unlockedLater: "Se desbloquea cuando un prestamista quiere fondear",
      locked1: "Direccion personal y fecha de nacimiento",
      locked2: "RFC / Numero de Seguro Social",
      locked3: "Identificacion oficial",
      lockedBadge: "Bloqueado"
    },
    footer: {
      step: "Paso",
      of: "de",
      back: "Atras",
      continue: "Continuar",
      post: "Publicar mi primer trato",
      skip: "Omitir por ahora — completare esto despues",
      submitting: "Procesando..."
    }
  },

  rateLender: { title: "Calificar al Prestamista", subtitle: "Tu préstamo ha finalizado. ¿Cómo fue tu experiencia con", ratingLabel: "Calificación", reviewLabel: "Reseña pública (opcional)", reviewPh: "Escribe sobre tu experiencia trabajando con este prestamista...", submit: "Enviar Calificación", success: "¡Gracias! Tu calificación ha sido publicada en el perfil del prestamista.", close: "Cerrar" },

  leaveReview: { pageTitle: "Dejar una reseña", pageSub: "Las reseñas se desbloquean después de que un trato se cierra. Son públicas, están vinculadas a tu cuenta y no pueden ser anónimas. PML puede marcar o eliminar reseñas que violen nuestros términos.", closedBadge: "Cerrado", rateTitle: "Califica a tu prestamista", rateSub: "Tu reseña honesta ayuda a otros prestatarios a tomar decisiones informadas.", tapToRate: "Toca para calificar", labels: ["", "Malo", "Por debajo del promedio", "Bueno", "Genial", "Excepcional"], writeReview: "Escribe tu reseña", reviewPh: "¿Cómo fue la experiencia trabajando con este prestamista? Comunicación, velocidad, equidad...", tagsTitle: "¿Qué destacó? (opcional)", tags: ["Fondeo rápido", "Comunicación clara", "Términos justos", "Flexible", "Profesional", "Trabajaría con él de nuevo"], importantNote: "Importante: No incluyas números de teléfono, correos electrónicos ni información de contacto fuera de la plataforma en tu reseña. Las reseñas son públicas y están vinculadas a tu nombre real.", submitBtn: "Enviar reseña", skipBtn: "Omitir por ahora", submittedTitle: "Reseña enviada", submittedSub: "Gracias. Tu reseña ahora está visible en el perfil de {name}. {name} también tendrá la oportunidad de calificarte a ti como prestatario.", backBtn: "Volver al panel" },

  faq: {
    title: "Preguntas Frecuentes",
    subtitle: "Encuentra respuestas rápidas sobre cómo funciona el marketplace, los contratos y las reglas de la plataforma.",
    back: "Volver al dashboard",
    sections: [
      {
        title: "1. Sobre el Marketplace y Privacidad",
        items: [
          { q: "¿Qué tipos de proyectos se pueden financiar?", a: "La plataforma soporta principalmente proyectos inmobiliarios, incluyendo Fix and Flip, Slow Flip, Rentas, Comercial y Nueva Construcción." },
          { q: "¿Mi información personal y la dirección de la propiedad son públicas?", a: "No de forma predeterminada. La plataforma utiliza un sistema de 'Identidad Oculta' (Shielded Identity) en el Marketplace. Los prestamistas solo ven métricas financieras (ARV, monto solicitado, LTV), y deben solicitar formalmente acceso a los documentos para ver el nombre de tu LLC y la dirección exacta." },
          { q: "¿Qué es el LTV (Loan-to-Value)?", a: "Es la relación entre el monto del préstamo solicitado y el valor de la propiedad una vez reparada (ARV). La plataforma calcula esto automáticamente y alerta si el LTV supera los umbrales de riesgo (por ejemplo, >75%)." }
        ]
      },
      {
        title: "2. Ofertas (Quotes) y Negociación",
        items: [
          { q: "¿Cómo funcionan las ofertas de los prestamistas?", a: "Los prestamistas envían cotizaciones formales (Quotes) que incluyen el monto principal, la tasa de interés anual, el plazo de amortización (ej. 6, 9, 12 meses) y los puntos de cierre." },
          { q: "¿Cómo se estructuran los desembolsos?", a: "Las ofertas pueden estructurarse para desembolsar el 100% del capital al cierre (Full) o mediante ministraciones basadas en avances de obra (Draws)." },
          { q: "¿Puedo negociar una oferta recibida?", a: "Sí, el sistema permite enviar contraofertas. Puedes ajustar el monto, la tasa de interés, el plazo en meses, los puntos y añadir notas antes de reenviarla al prestamista." }
        ]
      },
      {
        title: "3. Contratos y Pagos",
        items: [
          { q: "¿Cómo se calculan los pagos mensuales?", a: "La mayoría de los préstamos tipo puente se estructuran como 'Solo Interés' (Interest Only), donde pagas únicamente el interés devengado mensual basado en un año comercial de 360 días (Per diem). También se soportan préstamos amortizados o estructurados como 'Balloon'." },
          { q: "¿Qué sucede en caso de atraso?", a: "El sistema cambia el estado del contrato a 'Delinquent' (En mora) o 'Late'. Los contratos incluyen penalizaciones por pago tardío (Late Fees), que pueden configurarse como un monto fijo o un porcentaje." },
          { q: "¿Qué es la Carta de Compromiso (Commitment Letter)?", a: "Es un documento oficial autogenerado por la plataforma una vez que se acepta una oferta, el cual desglosa el monto, tasas, fechas de vencimiento, tarifas de la plataforma y contiene las firmas electrónicas de ambas partes." },
          { q: "¿Cómo funciona la liquidación (Payoff)?", a: "El panel incluye una 'Calculadora de liquidación' donde puedes seleccionar una fecha de corte futura para calcular el capital restante más los intereses devengados hasta ese día exacto." }
        ]
      },
      {
        title: "4. Reglas de la Plataforma y Confianza",
        items: [
          { q: "¿Puedo comunicarme por fuera de la plataforma con un prestamista?", a: "No está permitido compartir información de contacto directo. El sistema de mensajería interna detecta y bloquea automáticamente los mensajes que intentan enviar números de teléfono o correos electrónicos." },
          { q: "¿Cómo sé si un prestamista es confiable?", a: "Los prestamistas pasan por niveles de verificación: 'Business Verified' (entidad legal y EIN verificados) y 'Fully Verified' (incluye SSN encriptado e identificación oficial del firmante)." },
          { q: "¿Qué es el PML Score?", a: "Es un sistema de calificación donde los prestatarios y prestamistas se evalúan mutuamente tras un trato (de 1 a 5 estrellas). El promedio se traduce en una letra de calificación (ej. A+, B, C) visible en sus perfiles." }
        ]
      }
    ]
  }
};