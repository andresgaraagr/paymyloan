export const landing = {
  prototype: {

    lenderLanding: {
      hero: {
        badge: "Para Prestamistas Privados",
        // Handoff v1.2 (landing de prestamista, demo 6-nov ronda 52d). LEGAL-FLAG(v1.2): "pasivos" en el subtítulo sigue abierto con legal.
        title1: "Deja de Hacerla de Niñera de Prestatarios",
        title2: "",
        sub: "Es hora de que los préstamos privados sean pasivos, fluidos y fáciles. Tú prestas el dinero. Nosotros llevamos tu escritorio.",
        btn1: "Explorar tratos abiertos",
        btn2: "Únete como prestamista",
        demoBtn: "Tomar el Tour de Demostración"
      },
      ribbon: {
        title: "PML usa IA para potenciar todo tu negocio de préstamos",
        items: [
          { short: "VP", title: "Verificar Prestatarios", desc: "Te conecta con los mejores clientes" },
          { short: "AT", title: "Análisis de Tratos", desc: "Toma decisiones en segundos" },
          { short: "CA", title: "Comunicación Automática", desc: "Papeleo de oficina resuelto" },
          { short: "1 hr/sem", title: "Gestiona tu Negocio", desc: "Adminístralo en una hora a la semana" },
          { short: "MF", title: "Mercado de Fondeo", desc: "Accede a tratos en todo el país" },
          { short: "SPA", title: "Sistema de Pagos Automáticos", desc: "Pagos gestionados automáticamente" },
          { short: "1-Clic", title: "Liquidación en 1 Clic", desc: "Cartas de liquidación al instante" }
        ]
      },
      features: {
        label: "Lo que obtienes",
        title: "Conviértete en un Profesional.",
        sub: "Cada herramienta que necesitas para encontrar grandes prestatarios, analizar rápido y recibir tus pagos a tiempo — siempre.",
        cards: [
          { title: "No más pagos perdidos", desc: "PML envía recordatorios automáticos a tus prestatarios antes de cada fecha de vencimiento. Las penalizaciones por atraso se rastrean automáticamente. Te notificamos en el momento en que se procesa un pago — sin perseguir a nadie, sin hojas de cálculo, sin llamadas incómodas." },
          { title: "Presta más dinero", desc: "Establece tus criterios una vez y deja que el flujo de tratos llegue a ti. Entre más capital despliegues a través de PML, más crece tu perfil de prestamista — atrayendo mejores prestatarios con historiales sólidos. Escala tu cartera sin escalar tus costos operativos." },
          { title: "Busca a los mejores prestatarios en todo el país", desc: "Filtra tratos por estado, tamaño del préstamo, LTV, tipo de propiedad y calificación del prestatario. Cada prestatario en PML tiene su identidad verificada con un historial de pagos real. Encuentra al operador adecuado para tu capital — sin importar en qué parte del país estén." },
          { title: "Analiza tratos y prestatarios en minutos — con IA", desc: "La IA de PML detecta señales de alerta antes de que fondees — advertencias de LTV, puntajes de confianza del ARV, brechas en el alcance y análisis del historial del prestatario. Lo que antes tomaba horas de debida diligencia, ahora toma minutos. Toma mejores decisiones, más rápido. Próximamente." }
        ]
      },
      how: {
        label: "Cómo funciona",
        title: "Tres pasos. Cero complicaciones.",
        sub: "Tú pones el capital. PML hace el resto.",
        steps: [
          { title: "Configura tus criterios una vez", desc: "Dile a PML tus preferencias de préstamo — estados, tamaños de préstamo, LTV máximo, tipos de propiedad, tasa mínima. Toma 5 minutos. Tu feed mostrará automáticamente tratos de prestatarios verificados que encajen." },
          { title: "Explora tratos y haz ofertas", desc: "Cada trato muestra finanzas completas — precio de compra, ARV, LTV, presupuesto de remodelación, calificación del prestatario. Entra, establece tus términos y haz una oferta. El prestatario acepta, hace contraoferta o rechaza. Todo en la plataforma." },
          { title: "Recibe pagos. PML hace el resto.", desc: "Una vez fondeado, PML rastrea cada pago, envía recordatorios al prestatario, gestiona aprobaciones de retiros, genera cartas de liquidación y te notifica de toda actividad. Tú revisas y apruebas. Así de simple." }
        ]
      },
      calc: {
        title: "Ve lo que tu dinero puede ganar.",
        sub: "Los prestamistas privados en PML promedian un 10–13% anual. Cero carga administrativa. Ajusta los controles para ver tus retornos proyectados.",
        cap: "Capital a desplegar",
        rate: "Tasa de interés promedio",
        loans: "Número de préstamos",
        mo: "Ingreso mensual por interés",
        moSub: "Pagos de solo interés de los prestatarios",
        yr: "Ingreso anual por interés",
        yrSub: "Asumiendo despliegue completo",
        total: "Retorno total del año 1",
        totalSub: "Los prestamistas conservan el 90% del interés en tratos conectados por PML",
        loansSuffix: "préstamos"
      },
      cta: {
        // v1.2 dice "We Run Your Desk for Free" (LEGAL-FLAG). v1.14 (posterior) llama al acceso de prestamista "No Current Monthly Cost"; gana ese texto.
        title: "Nosotros llevamos tu escritorio",
        sub: "Tú prestas el dinero. Nosotros llevamos tu escritorio. Los prestamistas no tienen costo mensual actual en PayMyLoan.ai.",
        btn1: "Prestamistas: regístrate aquí 👊",
        btn2: "Explorar tratos abiertos"
      }
    },
    // --- NUEVO OBJETO INFO PRESTAMISTA ---

    borrowerLanding: {
      hero: {
        badge: "Para Prestatarios Inmobiliarios",
        // Handoff v1.2 (landing de prestatario, demo 6-nov ronda 52d). LEGAL-FLAG(v1.2): "volver a ganar dinero" es una posible promesa de ganancias.
        title1: "Deja de Rogar por Dinero.",
        title2: " Empieza a Pedir Prestado como un Pro",
        sub: "Usa PML para llevar tu negocio de préstamos privados al siguiente nivel. Deja que despejemos tu escritorio y vuelve a ganar dinero.",
        btn1: "Empieza tu 1er trato 👊",
        btn2: "Demo en vivo"
      },
      proof: {
        items: [
          { val: "24–72 hrs", label: "Tiempo prom. para 1ra oferta" },
          { val: "$0", label: "Al publicar con enlace afiliado" },
          { val: "Sin buró", label: "Solo préstamos sobre activos" },
          { val: "1-clic", label: "Cartas de liquidación y retiros" }
        ]
      },
      features: {
        label: "Lo que obtienes",
        title: "Conviértete en un Profesional.",
        sub: "Analiza tu trato, preséntalo a tus prestamistas, configura el pago automático y solicita la liquidación. Tu plataforma de pagos PML todo en uno.",
        cards: [
          { title: "No más errores ni desorganización", desc: "Cada documento, trato y pago vive en un solo lugar. Ofertas, retiros, extensiones, cartas de liquidación — organizados automáticamente. No más buscar en correos o perder papeleo." },
          { title: "No más pagos perdidos", desc: "Recordatorios automáticos antes de cada vencimiento. Tu panel muestra exactamente qué se debe y cuándo. Paga a tiempo siempre — protege tu relación con el prestamista y tu calificación." },
          { title: "Liquidaciones en minutos", desc: "Elige la fecha y PML genera el monto exacto al instante — calculado a la tasa original de tu contrato en un año de 360 días. PDF oficial listo en segundos. Sin llamadas ni matemáticas." },
          { title: "Construye tu Score PML", desc: "Cada pago a tiempo, liquidación limpia y retiro completado construye tu calificación. Los prestamistas lo ven antes de fondear. Mejor score = aprobaciones rápidas, mejores tasas y más competencia por tus tratos." },
          { title: "Únete al mercado de fondeo", desc: "Publica tu trato y entra a un mercado de prestamistas privados verificados buscando desplegar capital. Sin brokers. Sin intermediarios. Los prestamistas compiten — tú eliges la mejor oferta." },
          { title: "Usa IA para presentar tus tratos", desc: "La IA de PML analiza tu trato y te ayuda a presentarlo de la mejor manera — confianza en ARV, claridad del alcance, LTV. Entra al mercado con un pitch que destaque. Próximamente." }
        ]
      },
      how: {
        label: "Cómo funciona",
        title: "Publica tu trato. Consigue fondeo. Repite.",
        sub: "Sin bancos. Sin brokers. Sin rodeos.",
        steps: [
          { title: "Publica tu trato en 5 minutos", desc: "Ingresa la dirección, monto, ARV y presupuesto de remodelación. Tu trato se publica de inmediato — prestamistas verificados en tu mercado lo ven y pueden enviarte ofertas." },
          { title: "Los prestamistas compiten. Tú eliges.", desc: "Múltiples prestamistas pueden enviarte ofertas. Compara tasas, plazos, puntos y tarifas lado a lado. Acepta, contraoferta o rechaza con un clic. Sin brokers en el medio." },
          { title: "PML maneja todo después del cierre.", desc: "Recordatorios de pago, retiros, cartas de liquidación, extensiones — todo en tu panel. Mantén feliz a tu prestamista, construye tu calificación y vuelve para tu siguiente trato con un historial más fuerte." }
        ]
      },
      cta: {
        title1: "¿Listo para que te Despidan?",
        title2: "Sal del trabajo de oficina hoy mismo",
        // "$1/mes" viene del handoff (plan Starter, catálogo v1.14). Los $99 son {subPrice}, que manda el back (SUBSCRIPTION_PRICE_CENTS).
        sub: "No te metiste a este negocio para sentarte en una oficina. Deja que PML se encargue de tu escritorio. Vuelve a hacer más tratos. $1/mes hasta tu primer pitch de préstamo, luego {subPrice}/mes. Se requiere tarjeta en el siguiente paso. Cancela cuando quieras antes de tu fecha de cobro.",
        btn1: "Empieza tu 1er trato 👊",
        btn2: "Ver una demo en vivo"
      }
    },

    modes: { lender: "Tengo Fondos", borrower: " Busco Fondeo" },
    tabs: {
      lender: ["Info", "Tratos en Vivo", "Demo", "Problemas que Resolvemos", "Para Quién Es", "Diferenciadores"],
      borrower: ["Info", "Encontrar Prestamistas", "Demo", "Problemas que Resolvemos", "Para Quién Es", "Diferenciadores"]
    },
    sidebar: {
      title: "Empieza", subLender: "Sin costo mensual actual.", subBorrower: "{starterMonthly}/mes hasta tu primer pitch, luego {subPrice}/mes.",
      emailPh: "Correo electrónico", passPh: "Contraseña", btnCreate: "Crear cuenta →", or: "o", btnSignIn: "Iniciar Sesión",
      noteLender: "Sin costo mensual actual. Sin tarjeta de crédito.", noteBorrower: "{starterMonthly}/mes hasta tu primer pitch, luego {subPrice}/mes. Se requiere tarjeta para activar.",
      postLenderQ: "¿Buscas fondear un trato?", postLenderA: "→ Explorar Tratos", postBorrowerQ: "¿Ya tienes cuenta?", postBorrowerA: "→ Publicar un Trato"
    },
  },

welcomeModal: { brand: "PayMyLoan", brandSuffix: ".ai", tagline: "Prestamos privados   simplificados.", question: " ¿Cómo podemos ayudarte hoy?", lender: { icon: "L", title: " Tienes fondos para desplegar?", sub: "Quiero fondear tratos inmobiliarios" }, borrower: { icon: "B", title: "¿Quieres fondear un trato?", sub: "Necesito capital para mi siguiente trato" }, signin: { icon: " ", title: "Iniciar sesión", sub: "Accede a tu portal" } },
  nav: { skip: "Saltar al formulario de registro", brand: "PayMyLoan", brandSuffix: ".ai", links: [ { href: "#como-funciona", label: "Cómo funciona" }, { href: "#costo", label: "Costo de la plataforma" }, { href: "#seguridad", label: "Seguridad" }, ], features: "Funcionalidades", howItWorks: "Cómo funciona", login: "Iniciar sesión", logout: "Cerrar sesión", notifications: "Notificaciones",cta: "Ingresar", themeToggle: "Cambiar tema", langToggle: "Cambiar idioma", backToDashboard: "Volver al panel", },

landingNav: { lenders: "Para Prestamistas", borrowers: "Para Prestatarios", why: "Por qué  PML", about: "Nosotros", demo: "Demo", founderStory: "Historia del Fundador", signIn: "Iniciar sesión", getStarted: "Comenzar gratis" },
  hero: { eyebrow: "Servicing de préstamos privados", title: "Un solo saldo en el que ambos confían.", deck: "PayMyLoan.ai administra préstamos privados con garantía inmobiliaria: el prestatario paga por ACH, el prestamista ve exactamente qué se pagó y de qué propiedad, y ambos trabajan sobre los mismos términos, documentos y saldo.", points: [ "Pago por ACH: 0.8% con tope de $5.00 por transacción", "Términos aceptados por las dos partes, con fecha, hora e IP", "Verificación en dos pasos obligatoria para prestamistas", ], trustLabel: "Operado por", trust: [ "Dueño a Dueño LLC", "Pagos procesados por Stripe", "ACH Direct Debit", ], },

  pmlHero: { badge: "Gestión de Préstamos con IA", subtitle: "PML — Prestamista de Dinero Privado. PayMyLoan.ai. Ambas partes del acuerdo.", title1: "De la propuesta", title2: "al pago final.", title3: "Una sola plataforma.", by: "por PayMyLoan.ai", desc: "La propuesta. La solicitud de préstamo. El compromiso. El procesamiento de pagos. La liquidación. Todo en un solo lugar — tanto para prestatarios como para prestamistas.", cta1: "Quiero acceso anticipado", cta2: "Ver cómo funciona", },

  whoItHelps: { eyebrow: "A quién ayuda", title1: "Una plataforma.", title2: "Seis problemas resueltos.", lead: "PML elimina el caos de los préstamos privados — dando a los prestatarios claridad y a los prestamistas control, para que cada trato se cierre limpiamente.", cards: [ { role: "Prestatario", icon: " ", title: "Del pitch al pago en un solo lugar", points: [ "Todos los préstamos en un solo panel", "Genera pitches y cartas de compromiso", "Pagos automatizados — nunca más te atrases", "Pagos finales instantáneos y calificación PML" ] }, { role: "Prestamista", icon: " ", title: "Sabe quién pagó, qué se debe y qué sigue", points: [ "Seguimiento de pagos de todos los prestatarios", "Evalúa prestatarios antes de comprometer capital", "Genera cartas de compromiso y pagos finales", "Controla tu visibilidad en el mercado" ] }, { role: "Contador Interno", icon: " ", title: "Registros limpios, cero persecuciones", points: [ "División de capital vs interés en cada pago", "Cada préstamo vinculado a una propiedad", "Registros exportables — sin captura manual", "No más correos mensuales pidiendo detalles" ] }, { role: "Contador Público", icon: " ", title: "Listo para el cierre anual — a un clic", points: [ "Ingresos y gastos por intereses separados claramente", "Cada préstamo documentado por propiedad", "Reporte anual completo — exportable al instante", "No más rebuscar en correos para obtener registros" ] }, { role: "Compañía de Títulos", icon: " ", title: "Pagos finales antes del cierre — no después", points: [ "Estados de liquidación enviados directamente", "Ambas partes confirmadas con la misma cifra", "Sin apuros de último minuto en la mesa de firma", "Cierres limpios en cada ocasión" ] }, { role: "Aseguradora", icon: " ", title: "Cláusula hipotecaria — precisa siempre", points: [ "Datos del prestamista extraídos de su perfil PML", "Cláusula de acreedor hipotecario siempre al día", "Sin solicitudes manuales de detalles del prestamista", "Cada propiedad y préstamo documentado" ] } ], stats: [ { value: "< 30s", label: "Pago final generado" }, { value: "2", label: "Lados. Una plataforma." }, { value: "0", label: "Hojas de cálculo necesarias" }, { value: "100%", label: "Listo para el CPA a fin de año" } ] },

  beforeAfter: { eyebrow: "Antes vs Después", title: "Dos inversores. Mismo negocio. Diferentes herramientas.", before: { badge: "Sin PML", icon: " ", items: [ "Prestatario: ni idea a quién llamar para obtener una respuesta rápida del prestamista", "Prestatario: préstamos dispersos en 3 bancos, 2 prestamistas privados y una hoja de cálculo", "Prestatario: tu contador persiguiéndote cada mes para explicar qué préstamo es cuál", "Prestamista: ni idea de quién pagó, cuánto o cuándo — hasta que algo sale mal", "Prestamista: carrera de último minuto para calcular el pago final mientras la notaría espera" ] }, after: { badge: "Con PML", icon: " ", items: [ "Prestatario: todos los préstamos en un solo lugar — cada saldo, cada pago, cada propiedad", "Prestatario: envía tu pitch y carta de compromiso a un prestamista en minutos", "Prestatario: pago final generado al instante — sin esperas, sin idas y vueltas", "Prestamista: sabes exactamente quién pagó, qué cantidad y cuándo — en tiempo real", "Prestamista: historial de pagos e intereses listos para entregar directo a tu contador" ] } },

  soundFamiliar: { eyebrow: "¿Te suena familiar?", title: "Los préstamos de dinero privado funcionan en caos. No tiene por qué ser así.", cards: [ { role: "Prestatario", icon: "📝", title: "“Armar un pitch toma una eternidad.”", desc: "Dar formato a un resumen del trato, solicitud de préstamo y carta de compromiso para cada prestamista toma horas de trabajo manual. PML genera todo en minutos." }, { role: "Prestatario", icon: "🤝", title: "“La carta de compromiso está en algún lugar de mi correo.”", desc: "Las cartas de compromiso se pierden en hilos, sin firmar o extraviadas. PML mantiene cada compromiso vinculado al préstamo desde el primer día." }, { role: "Prestatario", icon: "💳", title: "“El procesamiento de pagos es un desastre.”", desc: "Transferencias manuales, Zelle, cheques — no hay un sistema consistente. PML centraliza el procesamiento de pagos para que cada transacción sea rastreada y confirmada." }, { role: "Prestamista", icon: "📋", title: "“¿Dónde está la solicitud del prestatario?”", desc: "Los prestamistas necesitan una solicitud estandarizada de cada prestatario antes de comprometerse. PML da a los prestatarios una solicitud integrada que alimenta directamente al prestamista." }, { role: "Prestamista", icon: "🔍", title: "“Necesito verificar a quién le estoy prestando.”", desc: "Búsqueda de entidades, verificación de antecedentes, historial crediticio — los prestamistas arriesgan capital real y necesitan evaluar a los prestatarios. PML centraliza esa debida diligencia en un solo lugar." }, { role: "Prestamista", icon: "🏘️", title: "“No tengo un flujo de tratos consistente.”", desc: "Los prestamistas con capital ocioso necesitan que los prestatarios calificados los encuentren. El mercado de PML conecta a los prestamistas con flujo de tratos evaluado automáticamente." }, { role: "Prestamista", icon: "📊", title: "“Mi contador necesita el desglose de intereses — otra vez.”", desc: "PML rastrea el capital vs. intereses en cada pago y exporta reportes limpios que tu contador realmente puede usar." }, { role: "Prestatario", icon: "💸", title: "“Olvidé hacer el pago.”", desc: "Las transferencias manuales se olvidan. Los pagos atrasados dañan las relaciones con los prestamistas y pueden detonar cláusulas de incumplimiento. PML automatiza los pagos para que nada se escape." } ], solution: { icon: "✅", title: "PML arregla ambos lados.", desc: "Una plataforma. Los prestatarios obtienen claridad, velocidad y organización. Los prestamistas obtienen rastreo de pagos, registros de intereses y liquidaciones instantáneas. Construido para dinero privado." } },

  liveActivity: { eyebrow: "Actividad en vivo", title1: "El mercado monetario privado,", title2: "en tiempo real.", desc: "Cada solicitud de préstamo, cada trato activo, cada transacción cerrada — rastreada en PML.", stats: { requested: { label: "Préstamos Solicitados", value: "47", desc: "Solicitudes de préstamo activas en el mercado", live: "EN VIVO" }, current: { label: "Préstamos Actuales", value: "312", desc: "Préstamos siendo administrados activamente", metric: "$48.2M total pendiente" }, closed: { label: "Préstamos Cerrados", value: "1,204", desc: "Total de tratos completados en PML", metric: "$187.4M total fondeado ✓" } }, map: { title: "Actividad de Tratos — Estados Unidos", legendRequested: "Solicitado", legendCurrent: "Actual", legendClosed: "Cerrado" } },

  comingSoon: { eyebrow: "Próximamente", title1: "El Mercado de ", title2: "Dinero Privado.", desc: "Donde los prestatarios con tratos se conectan directamente con prestamistas que tienen capital listo para desplegar. Dentro de PML, los prestatarios pueden generar un pitch deck, crear una carta de compromiso y obtener fondeo — todo en un solo lugar.", card1: { eyebrow: "Para Prestamistas", title: "Explora Prestatarios Buscando Capital", desc: "Ve un feed en vivo de prestatarios buscando fondos activamente. Revisa el perfil PML de cada prestatario — historial de préstamos, pagos a tiempo, total pedido — antes de comprometer un solo dólar.", points: [ "Explora solicitudes de préstamo activas con detalles completos", "Revisa la Calificación PML + perfil completo antes de comprometerte", "Haz ofertas directamente dentro de la plataforma", "Construye tu perfil de prestamista — tratos fondeados, capital desplegado, tiempo de respuesta, calificación" ] }, card2: { eyebrow: "Perfiles PML", title: "Ambas Partes Construyen Credibilidad.", desc: "Prestatarios y prestamistas ganan un perfil público de PML basado en su historial real dentro de la plataforma.", borrowerLabel: "Perfil del Prestatario", borrowerStats: [ { label: "Préstamos Totales", value: "14" }, { label: "Tasa de Pago a Tiempo", value: "97%" }, { label: "Total Pedido", value: "$2.4M" }, { label: "Calificación PML", value: "A+" } ], lenderLabel: "Perfil del Prestamista", lenderStats: [ { label: "Tratos Fondeados", value: "31" }, { label: "Total de Capital Desplegado", value: "$4.1M" }, { label: "Tiempo Prom. de Respuesta", value: "< 24hrs" }, { label: "Calificación PML", value: "A+" } ] } },

  featuresGrid: { eyebrow: "Qué obtienes", title: "Todo para gestionar préstamos privados limpiamente.", items: [ { label: "01 — PRESTATARIO", title: "Todos los préstamos en un solo lugar", desc: "Cada préstamo privado, cada propiedad, cada saldo — un solo panel. Se acabó el buscar entre correos y hojas de cálculo." }, { label: "02 — PRESTATARIO", title: "Estados de cuenta de liquidación al instante", desc: "Genera una liquidación exacta al día en segundos. Envíala directo a la compañía de títulos. Sin esperar a tu prestamista." }, { label: "03 — PRESTATARIO", title: "Generador de propuestas (Pitch Deck)", desc: "Llena los datos de tu trato dentro de PML y genera al instante una propuesta profesional para enviar a los prestamistas — detalles de la propiedad, solicitud, términos y finanzas formateados automáticamente." }, { label: "04 — PRESTAMISTA", title: "Rastreo de pagos", desc: "Sabe exactamente quién pagó, cuánto y cuándo. Cada prestatario. Cada préstamo. Siempre al día." }, { label: "05 — PRESTAMISTA", title: "Rastreo de intereses para contadores", desc: "División de capital vs interés en cada pago — limpio, exportable y listo para tu contador o CPA." }, { label: "06 — AMBOS", title: "Mismos números, ambas partes", desc: "Prestatario y prestamista inician sesión y ven los mismos datos en vivo. Sin disputas. Sin sorpresas en el cierre. Nunca." } ] },

  dashboardSplit: { eyebrow: "Tablero", title: "Ambas partes ven la misma verdad.", desc1: "Prestatarios y prestamistas tienen un inicio de sesión privado con datos del préstamo en vivo. Lo que debes y lo que te deben — siempre sincronizado.", desc2: 'No más llamadas preguntando "¿cuál es mi saldo?". No más disputas en el cierre. Todos ven el mismo número.', mockLogo: "PML.ai", mockBadge: "● En vivo", mockCard1Label: "Liquidación total — Válida hasta el 31 de Ago", mockCard1Value: "$292,955.54", mockCard1Sub: "↓ $95.34/día después del 31 de Ago", mockCard2Label: "Capital", mockCard2Value: "$290,000", mockCard3Label: "Interés Acumulado", mockCard3Value: "$2,955.54", },

  profilesDirectory: { eyebrow: "Perfiles y Directorio", title1: "Tu reputación ", title2: "te sigue.", desc: "Cada trato, cada pago, cada préstamo construye tu perfil PML. Los prestatarios encuentran prestamistas. Los prestamistas evalúan a los prestatarios. Ambas partes saben exactamente con quién están tratando.", borrower: { badge: "Perfil del Prestatario", name: "Liam Brown", location: "Memphis, TN · Inversor Inmobiliario", stat1Label: "Préstamos Totales", stat1Value: "14", stat2Label: "Tasa de Pago a Tiempo", stat2Value: "97%", stat3Label: "Calificación PML", stat3Value: "A+" }, lender: { badge: "Directorio de Prestamistas", title: "Encuentra un Prestamista", subtitle: "Busca prestamistas activos en préstamos privados", lender1Name: "NextGen Growth LLC", lender1Desc: "Memphis, TN · Hasta $500K · 10–13%", lender1Deals: "31 tratos", lender2Name: "Private Capital Group", lender2Desc: "Nashville, TN · Hasta $1M · 10–12%", lender2Deals: "18 tratos", lender3Name: "Préstamos Southland LLC", lender3Desc: "Birmingham, AL · Hasta $300K · 11–14%", lender3Deals: "9 ofertas" } },

  pmlCta: { title1: "Tus préstamos,", title2: "organizados.", brand: "PML", brandSuffix: " — PayMyLoan.ai", desc: "Únete a la lista de acceso anticipado. Sé de los primeros cuando lancemos." },

  pmlFooter: { by: "por PayMyLoan.ai", rights: "PML / PayMyLoan.ai — Préstamos Privados, Finalmente Organizados." },

  how: { eyebrow: "Cómo empieza", title: "Cuatro pasos hasta el primer calendario de pagos.", steps: [ { title: "Crea tu cuenta", body: "Cualquiera de las dos partes da de alta el préstamo y captura la propiedad que queda en garantía: dirección, tipo y, si la tienes, la parcela.", }, { title: "Invita a la otra parte", body: "Se envía por correo un enlace de acceso único. Quien lo recibe crea su contraseña y entra directo al préstamo, sin buscar nada.", }, { title: "Ambos aceptan los términos", body: "La contraparte revisa monto, tasa, plazo y vencimiento. Acepta, o rechaza con comentario. Cada aceptación queda registrada con fecha, hora e IP.", }, { title: "El préstamo se activa", body: "Con las dos aceptaciones se genera el calendario de pagos y ambos ven el mismo saldo desde su tablero.", }, ], },

  security: { eyebrow: "Seguridad", title: "Aquí se mueve dinero de terceros. El acceso se trata así.", items: [ { title: "Verificación en dos pasos obligatoria", body: "Para prestamistas no es opcional: son quienes controlan a dónde va el dinero.", }, { title: "Permisos por préstamo, no por rol global", body: "Cada consulta se filtra por tu participación en ese préstamo. No hay rol que abra todo.", }, { title: "Nunca guardamos números de cuenta", body: "Stripe guarda el método de pago. Nosotros guardamos su identificador y los últimos cuatro dígitos.", }, { title: "Bitácora de los eventos que importan", body: "Cambios de términos, aceptaciones, aprobación de payoff, cambio de cuenta bancaria y descarga de documentos quedan registrados.", }, { title: "Aviso ante cualquier cambio bancario", body: "Se notifica a las dos partes. Es el vector de fraude clásico en servicing y se trata como tal.", }, { title: "Documentos privados por préstamo", body: "Pagaré, deed of trust y settlement statement se sirven con enlace de vigencia corta, nunca con URL pública.", }, ], },

  footer: { tagline: "Servicing de préstamos privados con garantía inmobiliaria.", entity: "Subsidiaria de Dueño a Dueño LLC", links: [ { href: "/terms", label: "Términos de servicio" }, { href: "/aviso-de-privacidad", label: "Aviso de privacidad" }, ], linksNote: "", rights: "Todos los derechos reservados.", },

  whyPml: {
      hero: {
        eyebrow: "Por qué PayMyLoan.ai",
        title: "¿Quién eres?",
        subtitle: "Elige tu rol y te mostraremos exactamente qué hace PML por ti."
      },
      roles: {
        lender: "Soy Prestamista",
        borrower: "Soy Prestatario"
      },
      lender: {
        hero: {
          badge: "Para Prestamistas Privados",
          title1: "Administra todo tu negocio de préstamos",
          title2: "desde tu pantalla.",
          subtitle: "La mayoría de los prestamistas privados siguen usando hojas de cálculo y correos. PML lo reemplaza todo: los prestatarios hacen el trabajo pesado, tú tomas las decisiones."
        },
        cards: [
          {
            title: "Evalúa al prestatario sin mover un dedo",
            desc: "Cada prestatario completa verificación de identidad antes de publicar un trato. Verás su calificación PML, basada en su historial real de pagos dentro de la plataforma.",
            points: ["Identidad y entidad verificadas en el registro", "Score PML visible en cada tarjeta de trato", "Los pagos atrasados bajan su score permanentemente", "Requiere verificación de identidad antes de fondear"]
          },
          {
            title: "Evalúa el trato con números reales",
            desc: "Los prestatarios ingresan precio de compra, ARV y presupuesto de remodelación. PML calcula el LTV automáticamente. Tu feed solo muestra tratos que coinciden con tus criterios.",
            points: ["Barra de LTV con tope automático ajustable", "Filtra por estado, monto, LTV y tipo de propiedad", "Negocia o envía contraofertas directamente", "Finanzas completas visibles antes de dar clic"]
          },
          {
            title: "Nunca más pierdas un pago",
            desc: "PML rastrea cada fecha de vencimiento y envía recordatorios al prestatario. Si hay un atraso, te notificamos y se registra en su score. No tienes que perseguir a nadie.",
            points: ["Recordatorios automáticos antes del vencimiento", "Cargos por mora aplicados automáticamente", "Notificación instantánea al registrarse el pago", "Panel de historial de pagos mes a mes"]
          },
          {
            title: "Genera liquidaciones (payoffs) en segundos",
            desc: "El prestatario solicita su liquidación en la plataforma y PML calcula el monto exacto basado en la tasa original en un año de 360 días. PDF fechado y generado al instante.",
            points: ["El prestatario elige la fecha, PML hace la matemática", "Cálculo en base a año de 360 días", "PDF oficial de liquidación listo en segundos", "Tasa de contrato original — sin sorpresas"]
          },
          {
            title: "Solicitudes de retiro (Draws) simplificadas",
            desc: "El prestatario envía fotos, video con GPS y lista de verificación por la plataforma. Tú revisas y apruebas con un clic. El dinero se libera vía ACH. Sin correos perdidos.",
            points: ["Requiere mínimo 6 fotos y video de 60s", "Verificación GPS y de fecha/hora en multimedia", "Lista de inspección requerida antes de enviar", "Transferencia ACH automática al aprobar"]
          },
          {
            title: "Extensiones seguras y protegidas",
            desc: "Si el proyecto se retrasa, el prestatario solicita una extensión a la misma tasa y términos. Firma electrónicamente y autoriza el pago de tarifas. Tu dinero sigue protegido.",
            points: ["Misma tasa y términos, un plazo adicional completo", "Firma electrónica y autorización ACH inicial", "Cobro de comisión de extensión automático", "Nuevo calendario de pagos autogenerado"]
          }
        ],
        mantra: {
          quote: "La mayoría quiere un retorno SOBRE su dinero. Los mejores quieren el retorno DE su dinero.",
          author: "PayMyLoan.ai — Construido para Main Street, no Wall Street"
        },
        cta: {
          title: "Los prestamistas no tienen costo mensual actual.",
          subtitle: "Sin tarifas mensuales. Sin costos ocultos. Solo retornos y una plataforma que trabaja tan duro como tú.",
          btnGhost: "Explorar tratos",
          btnPrimary: "Crear cuenta gratis →"
        }
      },
      borrower: {
        hero: {
          badge: "Para Prestatarios Inmobiliarios",
          title1: "Deja de perseguir prestamistas.",
          title2: "Deja que ellos vengan a ti.",
          subtitle: "Otras plataformas te ponen en la silla fría: correos, comisiones y esperas de semanas. PML lo cambia: publica una vez y los prestamistas en tu área te encontrarán."
        },
        cards: [
          {
            title: "Sin bancos. Sin revisión de crédito.",
            desc: "El dinero privado se basa en activos, no en crédito. A los prestamistas de PML les importa el valor de la propiedad, tu ARV y tu plan, no tu score FICO o tu relación deuda/ingreso.",
            points: ["Sin W-2s, declaraciones de impuestos ni solicitudes bancarias", "Los prestamistas evalúan el trato, no tu historial crediticio", "Cierres en días, no en meses", "Funciona para LLCs, corporaciones e individuos"]
          },
          {
            title: "Los prestamistas compiten. Tú eliges.",
            desc: "Publica una vez y deja que el mercado trabaje. Prestamistas privados verificados ven tu trato y envían ofertas. Compara, negocia y acepta sin intermediarios.",
            points: ["Ve todas las ofertas lado a lado (tasa, puntos, plazo)", "Contraoferta directamente en la plataforma", "Sin tarifas de brokers ni intermediarios", "Las primeras ofertas suelen llegar en 24–72 horas"]
          },
          {
            title: "Nunca más olvides un pago",
            desc: "Tu panel de PML muestra cada pago, monto y fecha de vencimiento. Recordatorios automáticos te avisan con tiempo. Pagar a tiempo sube tu score como prestatario.",
            points: ["Recordatorios automáticos antes del vencimiento", "Historial de pagos completo siempre visible", "Los pagos a tiempo mejoran tu Score PML", "Los pagos atrasados se registran permanentemente"]
          },
          {
            title: "Genera tu propia carta de liquidación",
            desc: "¿Listo para vender o refinanciar? Selecciona la fecha y PML generará el monto exacto de liquidación en un PDF al instante. Sin llamadas ni esperas por tu prestamista.",
            points: ["Elige cualquier fecha, PML hace el cálculo", "Carta oficial en PDF lista en segundos", "Cálculo exacto basado en año de 360 días", "Tasa de contrato original — sin tasas de castigo"]
          },
          {
            title: "Retiros (Draws) rápidos y simples",
            desc: "Sube fotos, un video rápido y completa el checklist directamente desde tu teléfono. PML lo verifica y lo envía al prestamista. Al aprobar, los fondos llegan vía ACH.",
            points: ["Sube fotos, video y checklist desde el celular", "El prestamista revisa y aprueba en la plataforma", "Fondos liberados automáticamente vía ACH", "Historial completo de retiros por proyecto"]
          },
          {
            title: "¿Necesitas más tiempo? Pide una extensión.",
            desc: "Si tu proyecto toma más tiempo, solicita una extensión antes del vencimiento. Obtienes un término adicional con las mismas condiciones. Lo firmas, se aprueba y estás cubierto.",
            points: ["Misma tasa y términos — sin renegociar", "Firma electrónica directamente en el panel", "El prestamista aprueba sin llamadas incómodas", "Nuevo calendario de pagos se genera al aprobar"]
          }
        ],
        mantra: {
          quote: "Construido para Main Street, no Wall Street.",
          author: "PayMyLoan.ai — Dinero privado, hecho simple."
        },
        cta: {
          title: "Los prestamistas en tu mercado te esperan.",
          subtitle: "Publica gratis tu primer trato con un código de referido, o paga {subPrice}/mes. Sin bancos. Sin brokers. Sin esperas.",
          btnGhost: "Buscar prestamistas",
          btnPrimary: "Publicar trato gratis"
        }
      }
    },
    aboutUs: {
      hero: {
        subtitle: "RESPUESTAS REALES. OPCIONES MÁS BRILLANTES."
      },
      whatIs: {
        title: "¿Qué es PayMyLoan.ai?",
        desc: "PayMyLoan.ai (PML) es una plataforma de préstamos de dinero privado construida para inversores inmobiliarios y prestamistas privados. Conecta a prestatarios que necesitan financiamiento rápido y flexible con prestamistas que buscan retornos sólidos respaldados por bienes raíces reales. Piénsalo como la capa de infraestructura para tratos de dinero privado: el lugar donde ambas partes de la transacción conviven, se comunican, rastrean y reciben pagos."
      },
      whoItIsFor: {
        title: "Para quién es",
        borrowersLabel: "Los Prestatarios",
        borrowersDesc: "son inversores inmobiliarios (operadores fix-and-flip, inversores BRRRR, propietarios, desarrolladores) que necesitan préstamos puente para fondear sus tratos rápidamente. PML les da un lugar para publicar tratos, construir un historial, ser analizados por Scout (la IA), y presentar directamente a prestamistas listos para fondear.",
        lendersLabel: "Los Prestamistas",
        lendersDesc: "son individuos privados o pequeños fondos que quieren mejores retornos que una cuenta de ahorros, respaldados por bienes raíces. PML les da un flujo de tratos curado, perfiles de prestatarios para evaluar el riesgo y pagos ACH automatizados para que cobren intereses mensuales sin perseguir a nadie."
      },
      coreProblem: {
        title: "El problema central que resuelve PML",
        desc: "PayMyLoan.ai (PML) es una plataforma de préstamos de dinero privado construida para inversores inmobiliarios y prestamistas privados. Conecta a prestatarios que necesitan financiamiento rápido y flexible con prestamistas que buscan retornos sólidos respaldados por bienes raíces reales. Piénsalo como la capa de infraestructura para tratos de dinero privado: el lugar donde ambas partes de la transacción conviven, se comunican, rastrean y reciben pagos."
      }
    },
    lenderFaq: {
      hero: { 
        label: "Confianza y Seguridad", 
        title: "¿Está seguro mi dinero en PayMyLoan?", 
        sub: "Cada pregunta que un prestamista inteligente se hace antes de invertir su capital — respondida directamente." 
      },
      trustBadges: [
        { title: "2FA en todos los cambios", sub: "Banco, contraseña, correo — protegidos" },
        { title: "Prestatario verificado", sub: "Antecedentes + crédito + entidad" },
        { title: "Documentos archivados", sub: "Pagaré + deed of trust" },
        { title: "Garantía inmobiliaria", sub: "Límite estricto de 75% LTV" },
        { title: "ACH automatizado", sub: "Cobros el día 1 de cada mes" }
      ],
      faqGroups: [
        {
          title: "Sobre PayMyLoan",
          items: [
            { q: "¿Qué es PayMyLoan y quién lo construyó?", a: "PayMyLoan fue construido por un inversor inmobiliario que ha pedido prestado aproximadamente $100 millones a prestamistas privados en 15,000 cierres. Tras ver a cada uno de esos prestamistas administrar sus préstamos en hojas de cálculo —sin software, sin automatización, sin un proceso estandarizado— construimos la infraestructura que debieron haber tenido desde el principio.<br><br>PayMyLoan no es un fondo. No retenemos tu dinero. Somos el sistema operativo entre prestatarios y prestamistas." },
            { q: "¿PayMyLoan retiene o toca mi dinero?", a: "No. PayMyLoan es una plataforma, no un fondo ni un custodio. Transfieres tu capital directamente a la compañía de títulos al cierre. Los pagos mensuales se debitan por ACH directamente desde la cuenta del prestatario a la tuya. PML nunca retiene tu capital.<br><br><strong>El único dinero que recauda PML</strong> son las tarifas de la plataforma cobradas a los prestatarios (suscripción y las tarifas del Acuerdo de tarifas y de los Términos). Tu capital va directo." },
            { q: "¿Es PayMyLoan un prestamista o broker con licencia?", a: "PayMyLoan es una plataforma tecnológica que facilita conexiones entre prestamistas privados y prestatarios. No somos un broker hipotecario, prestamista con licencia, ni agente de valores. Todas las decisiones de préstamo se toman directamente entre el prestamista y el prestatario. Debes consultar a un abogado con licencia en tu estado antes de otorgar préstamos privados si tienes dudas sobre los requisitos legales." }
          ]
        },
        {
          title: "Tu dinero y seguridad",
          items: [
            { q: "¿Cómo está protegida mi cuenta bancaria contra el fraude?", a: "Cada cambio en la cuenta bancaria o información ACH pasa por un filtro de seguridad de 3 capas:<br><ul><li><strong>SMS 2FA</strong> — código enviado a tu teléfono registrado. Debe ingresarse para continuar.</li><li><strong>Correo de alerta inmediata</strong> — enviado a tu dirección de correo actual en el momento en que se intenta un cambio, incluso antes de confirmarse.</li><li><strong>Retención de seguridad de 24 horas</strong> — la nueva información bancaria no entra en vigor hasta 24 horas después, dándote tiempo para detectar y detener cambios no autorizados.</li></ul><br>Si recibes un correo de alerta sobre un cambio que no solicitaste, llámanos de inmediato. Podemos congelar tu cuenta al instante." },
            { q: "¿Qué sucede si un prestatario deja de pagar?", a: "PayMyLoan automatiza las notificaciones y el rastro de documentos, pero el cobro del préstamo es tu derecho como prestamista — tu pagaré y escritura de fideicomiso (deed of trust) son tus instrumentos legales.<br><ul><li>Día 1 de retraso: el prestatario recibe correo + alerta SMS</li><li>Día 15: aviso formal al prestatario Y al prestamista registrado</li><li>Pago devuelto/Sin fondos: ambas partes son notificadas de inmediato, y se registra en el historial de pagos del prestatario</li></ul><br>PML no realiza cobranzas en tu nombre. Tu préstamo está garantizado por una escritura de fideicomiso contra la propiedad. Trabaja con tu abogado para los procedimientos formales de incumplimiento y ejecución hipotecaria si es necesario.", highlight: "Prestamistas inteligentes: el título y la escritura de fideicomiso son tu protección — no la plataforma. Siempre trabaja a través de una compañía de títulos autorizada al cierre." },
            { q: "¿Cómo me protege el límite del 75% LTV?", a: "Para prestatarios no verificados, PayMyLoan impone un límite estricto del 75% LTV (Préstamo ÷ ARV). Esto significa que incluso si el prestatario incumple y la propiedad se vende con descuento, hay un colchón de capital del 25% antes de que tu capital esté en riesgo.<br><br>Como prestamista, puedes establecer un umbral de LTV más alto para prestatarios que ya conoces y confías — pero el 75% es el límite por defecto para nuevas relaciones." },
            { q: "¿Puede alguien acceder a mi cuenta desde un dispositivo nuevo sin mi conocimiento?", a: "No. Cada inicio de sesión desde un dispositivo no reconocido activa un código SMS a tu teléfono. Sin ese código, el acceso se bloquea. También verás un registro de todas las sesiones activas en tu configuración de seguridad — y puedes revocar cualquier sesión al instante desde cualquier dispositivo." }
          ]
        },
        {
          title: "Evaluación de prestatarios",
          items: [
            { q: "¿Cómo evalúa PayMyLoan a los prestatarios?", a: "Los prestatarios pasan por hasta 4 filtros de verificación a medida que avanza su trato:<ul><li><strong>Filtro 1 — Registro:</strong> nombre, correo, teléfono</li><li><strong>Filtro 2 — Perfil:</strong> nombre de la entidad, EIN, años de experiencia</li><li><strong>Filtro 3 — Publicar:</strong> verificación telefónica 2FA, historial</li><li><strong>Filtro 4 — Identidad (cuando un prestamista quiere fondear):</strong> SSN, ID oficial, verificación de antecedentes, revisión de crédito suave — tarifa única de {verifyFee} para el prestatario</li></ul><br>Hasta que se complete la verificación de identidad, el prestatario aparece como \"No verificado\" y los prestamistas pueden ver ese estado en cada tarjeta de trato." },
            { q: "¿Qué me dice el Score PML?", a: "El Score PML refleja el historial verificado de un prestatario en la plataforma: número de tratos fondeados, tasa de pagos a tiempo, extensiones solicitadas y liquidaciones completadas. Se actualiza después de cada trato cerrado y cada pago.<br><ul><li><strong>Novato (0–2 tratos):</strong> nuevo en la plataforma</li><li><strong>Pro (3–9 tratos):</strong> historial establecido</li><li><strong>Estrella (10+ tratos):</strong> historial comprobado</li><li><strong>Edición Limitada:</strong> 10+ tratos, cero pagos atrasados, cero extensiones</li></ul><br>El score no reemplaza tu debida diligencia — pero te da una señal estandarizada que ningún prestamista basado en hojas de cálculo ha tenido antes." },
            { q: "¿Puedo ver el puntaje de crédito de un prestatario?", a: "Sí — para prestatarios con identidad verificada. PML realiza una <strong>revisión suave (soft pull)</strong> (no afecta el puntaje de crédito del prestatario). Verás el número de puntaje real y el nivel (750+ Excelente · 700–749 Bueno · 650–699 Regular · menos de 650 Pobre).<br><br>Un puntaje bajo muestra una advertencia amarilla en la tarjeta del trato pero NO bloquea automáticamente un acuerdo. Muchos inversores inmobiliarios experimentados tienen crédito personal más bajo pero historiales sólidos. Tú decides." }
          ]
        },
        {
          title: "Pagos y liquidaciones",
          items: [
            { q: "¿Cómo funciona el ACH — cuándo llega el dinero a mi cuenta?", a: "Los pagos mensuales de intereses se debitan de la cuenta bancaria del prestatario el día 1 de cada mes a través de Stripe ACH Debit + verificación bancaria de Plaid. La liquidación en tu cuenta generalmente toma 2–3 días hábiles.<br><br>El <strong>período inicial (stub period)</strong> (el mes parcial desde la fecha de cierre hasta fin de mes) se cobra en la hoja de liquidación al cierre en efectivo — no vía ACH. Tu primer débito ACH es el día 1 del mes siguiente al mes de cierre.<br><br>Ejemplo: Cierre el 15 de Septiembre → primer ACH el 1 de Noviembre." },
            { q: "¿Cómo funcionan las liquidaciones (payoffs)?", a: "Cuando un prestatario solicita una liquidación, PML genera una carta de liquidación automáticamente utilizando la tasa de interés original del contrato (no una tasa de penalización). Recibirás:<ul><li>Monto de liquidación válido hasta una fecha específica</li><li>Monto por día (per diem) para días adicionales</li><li>Carta de liquidación en PDF firmada</li><li>Alerta SMS inmediata</li></ul><br><strong>Protección contra fraude de transferencias:</strong> Las instrucciones completas de transferencia nunca se envían por correo electrónico. La carta de liquidación muestra solo los últimos 4 dígitos de tu cuenta. Prestatarios y compañías de títulos deben llamarte directamente para recibir los detalles completos.", highlight: "Siempre verifica los cambios en las instrucciones de transferencia llamando — nunca te bases solo en un correo electrónico." },
            { q: "¿Cuáles son las tarifas? ¿Me cobran algo como prestamista?", a: "<strong>Los prestamistas no tienen costo mensual actual.</strong><br><br>PML cobra a los prestatarios:<ul><li>$1/mes hasta tu primer pitch de préstamo, luego {subPrice}/mes (se requiere tarjeta; cancela cuando quieras antes de tu fecha de cobro)</li><li>Tarifa única de {verifyFee} por el reporte de perfil del prestatario</li><li>10% del interés mensual — solo cuando PML conectó el trato</li></ul><br>Tratos por invitación directa (tú invitaste al prestatario o ellos a ti) — el 10% del interés mensual es condonado para el prestatario." }
          ]
        }
      ],
      cta: { 
        title: "¿Listo para poner tu capital a trabajar?", 
        sub: "Las cuentas de prestamista no tienen costo mensual actual. Explora tratos en menos de 2 minutos.", 
        btn: "Crear cuenta gratis de prestamista" 
      }
    },
    lenderOptin: {
      hero: {
        eyebrow: "Gratis para prestamistas privados",
        title1: "Despliega tu capital ",
        title2: "más rápido.",
        body: "Obtén la checklist de 7 puntos que todo prestamista privado debe revisar antes de transferir fondos — además de un curso de 5 correos sobre cómo construir un sistema que proteja tu capital y lo mantenga trabajando.",
        proofs: ["Sin tarjeta para prestamistas.", "Los prestamistas no tienen costo mensual actual", "Cancela tu suscripción en cualquier momento"]
      },
      form: {
        title: "Obtén la checklist",
        sub: "Enviada al instante a tu bandeja de entrada",
        previewTitle: "Qué incluye — Checklist de 7 puntos",
        items: ["El título de propiedad está limpio", "El seguro está en orden", "El ARV es justificable", "El LTV es igual o menor a 75%", "El prestatario tiene capital en riesgo", "Proceso de retiros acordado por escrito", "Liquidación calculada correctamente"],
        fName: "Nombre",
        fNamePh: "Juan",
        email: "Correo electrónico",
        emailPh: "juan@ejemplo.com",
        capitalLabel: "¿Cuánto capital despliegas al año?",
        capSelect: "Selecciona un rango",
        capOptions: ["Menos de $250K", "$250K – $500K", "$500K – $1M", "$1M – $5M", "$5M+"],
        submit: "Enviarme la checklist",
        sending: "Enviando...",
        disclaimer: "Cero spam. Solo contenido útil para prestamistas privados. Cancela cuando quieras."
      },
      gets: {
        title: "Qué obtienes",
        sub: "La checklist más 5 correos que te enseñan a construir un sistema de préstamos real",
        cards: [
          { icon: "✓", title: "La checklist de 7 puntos", body: "Todo lo que debes verificar antes de transferir — título, seguro, LTV, retiros, liquidación. Entregada inmediatamente." },
          { icon: "📈", title: "El desglose de ROI", body: "Exactamente cuánto te generan $100K, $250K y $500K prestados al 12% por mes — y cómo maximizarlo." },
          { icon: "🎯", title: "Acceso a tratos en vivo", body: "Explora tratos publicados por prestatarios en PayMyLoan.ai. Ve el LTV, el mercado y el monto antes de crear una cuenta." }
        ]
      },
      sequence: {
        title: "La secuencia de 5 correos",
        sub: "Enviados durante 10 días — práctico, sin relleno",
        dayLabel: "Día",
        steps: [
          { day: "0", subject: "Tu checklist de prestamista privado (7 cosas a verificar antes de transferir)", desc: "Entrega instantánea — la checklist + intro a PML", tag: "Lead magnet", tagColor: "purple" },
          { day: "2", subject: "La mayoría de los prestamistas pierden dinero por este error", desc: "El costo real de no tener un sistema — y qué hacer al respecto", tag: "Punto de dolor", tagColor: "purple" },
          { day: "4", subject: "Tienes capital. Hay tratos publicados esta semana.", desc: "Explora tratos en vivo — no requiere cuenta", tag: "Prueba social", tagColor: "purple" },
          { day: "7", subject: "¿Cuánto estás ganando por cada dólar desplegado?", desc: "Las matemáticas detrás de $100K, $250K, $500K desplegados al 12%", tag: "ROI / Mates", tagColor: "purple" },
          { day: "10", subject: "Una pregunta antes de dejar de escribirte", desc: "Vía rápida o envío lento — tú eliges", tag: "Bifurcación", tagColor: "green" }
                ]
              }
            },
            messaging: {
              title: "Mensajes",
              dealThreads: "Conversaciones",
              noThreads: "Aún no hay conversaciones",
              notAllowed: "La mensajería aún no está disponible: se habilita cuando hay una oferta en negociación o un préstamo activo entre ustedes. Aún puedes leer este historial.",
              activeThread: "Conversacion activa",
              status: "Estado: Pre-cierre",
              inputPlaceholder: "Mensaje...",
              send: "Enviar",
              warningNote: "Los numeros de telefono y correos estan bloqueados. Todo contacto se mantiene en la plataforma. | Archivos soportados: imagenes, PDFs, documentos.",
              blockedMsg: "Mensaje bloqueado — contiene informacion de contacto. Toda comunicacion debe mantenerse en la plataforma.",
              justNow: "Justo ahora",
              view: "Ver",
              offerAccepted: "Oferta aceptada",
              achAuth: "Autorizacion ACH completada",
              readyToClose: "El prestatario notifico al prestamista — listo para cerrar"
            },
            missedPayment: {
              title: "Pago Atrasado",
              subtitle: "3802 University Cove · Préstamo #PML-2026-09-22-3802UCOVE",
              scoreBanner: {
                title: "Este pago atrasado se está registrando en tu score de prestatario PML",
                desc: "Cada pago atrasado o no realizado se registra permanentemente y afecta tu score general de prestatario PML. Los prestamistas pueden ver tu historial de pagos antes de decidir fondear tus tratos. Pagar de inmediato minimiza el impacto — entre más tiempo pase sin pagarse, mayor será la reducción del score.",
                currentScore: "Score actual",
                projectedDrop: "-18 pts proyectados si no se paga"
              },
              viewToggle: {
                borrower: "Vista de prestatario",
                lender: "Vista de prestamista"
              },
              alert: {
                title: "Pago vencido — 15 días de atraso",
                sub: "No se recibió tu pago del 1 de Noviembre. Se ha agregado un cargo por mora. Por favor paga de inmediato para evitar que se envíe un aviso de incumplimiento a tu prestamista."
              },
              paymentCard: {
                title: "Monto a pagar ahora",
                monthly: "Pago mensual (1 de Noviembre)",
                lateFee: "Cargo por mora (15 días @ 5% del pago)",
                perDiem: "Per diem acumulado",
                total: "Total a pagar hoy"
              },
              actionCard: {
                title: "Paga ahora para detener el reloj",
                sub: "Los cargos por mora dejan de acumularse el día que se recibe el pago. Tu prestamista aún no ha sido notificado del incumplimiento.",
                payBtn: "Pagar $1,207.50 ahora",
                contactBtn: "Contactar al prestamista para discutir"
              },
              timeline: {
                title: "Línea de tiempo del pago",
                events: [
                  { title: "Vencimiento del pago", date: "1 de Noviembre, 2026", desc: "Se debían $1,150. No se recibió pago." },
                  { title: "Fin del período de gracia — cargo por mora aplicado", date: "6 de Noviembre, 2026 (5 días)", desc: "El período de gracia de 5 días expiró. Se agregaron $57.50 de cargo por mora al saldo." },
                  { title: "Actualmente 15 días de atraso", date: "16 de Noviembre, 2026", desc: "El prestamista ha sido notificado. Paga de inmediato para prevenir el aviso de incumplimiento." },
                  { title: "Día 30 — aviso formal de incumplimiento", date: "1 de Diciembre, 2026 (si no se paga)", desc: "PML envía un aviso formal de incumplimiento. El prestamista puede iniciar procedimientos de cobro o ejecución hipotecaria." }
                ]
              },
              lenderAction: {
                title: "Opciones del prestamista — el prestatario tiene 15 días de atraso",
                options: [
                  { title: "Enviar recordatorio de pago", desc: "Notificar al prestatario a través de los mensajes de PML — recordatorio amigable antes de escalar." },
                  { title: "Ofrecer una extensión de pago", desc: "Acordar condonar el cargo por mora y extender la fecha de vencimiento — el prestatario debe aceptar en la plataforma." },
                  { title: "Emitir aviso formal de incumplimiento", desc: "Activar el reloj de 30 días para incumplimiento. PML genera y envía el aviso." }
                ]
              }
            },
            inviteFlow: {
              header: {
                label: "Función Versión 1.0",
                title: "Sistema de Invitación Directa",
                sub: "Trae a tu propio prestamista o prestatario — salta el mercado, conserva la infraestructura. Tres vistas: Widget de invitación del prestamista, campo de invitación al publicar un trato por el prestatario, y la landing page de marca compartida."
              },
              view1: {
                label: "Vista 1",
                title: "Panel de Prestamista — Invitar a un Prestatario",
                widgetTitle: "Invitar a un prestatario",
                widgetSub: "¿Tienes a un prestatario listo para ser fondeado? Envíale tu enlace de invitación personal. Su trato irá directo a ti — sin buscar, sin competencia.",
                linkTitle: "Tu enlace de invitación",
                copyBtn: "Copiar enlace",
                orDivider: "o enviar por correo",
                sendBtn: "Enviar invitación",
                inputHint: "Recibirán un correo de PML con tu nombre y un enlace directo para publicar su primer trato.",
                stats: { sent: "Invitaciones", signedUp: "Registrados", posted: "Tratos publ.", funded: "Fondeado" },
                feeTitle: "Cómo funcionan las tarifas para tratos invitados",
                feeBody1: "Cuando traes a tu propio prestatario, ",
                feeBody1Highlight: "PML no hizo la conexión",
                feeBody1Cont: " — por lo que no se aplica la participación de PML en el interés mensual.",
                feeBody2Highlight: "Qué sigue aplicando:",
                feeBody2Cont: " El prestatario paga su suscripción de {subPrice}/mes. Eso es todo. Sin el 10% del interés mensual.",
                feeBody3Highlight: "El trato se etiqueta",
                borrowerReceivesTitle: "Lo que recibe tu prestatario",
                borrowerReceivesBody: "Un correo de PayMyLoan.ai:\n\nAsunto: John Smith está esperando para fondear tu siguiente trato\n\n\"Hola — John Smith, un prestamista privado en PayMyLoan, tiene un trato reservado para ti. Publica tu propiedad en menos de 10 minutos y John podrá fondearla sin competir con nadie más.\"\n\nCTA: Publicar mi trato → dirige a una página de registro compartida etiquetada previamente a la cuenta de John."
              },
              view2: {
                label: "Vista 2",
                title: "Publicar Trato — Prestatario Invita a un Prestamista",
                stepTitle: "Paso 4 de 5 — Fondeo",
                stepSub: "Dinos cómo deseas encontrar a tu prestamista.",
                amountLabel: "Monto del préstamo solicitado",
                termLabel: "Plazo preferido",
                haveLenderLabel: "¿Ya tienes un prestamista?",
                optionalTag: "Opcional",
                haveLenderHint: "Ingresa su correo y le enviaremos una invitación directa para fondear este trato — sin el mercado público, sin competencia.",
                inviteBtn: "Invitar prestamista",
                lenderFoundName: "James Rivera — Rivera Capital",
                lenderFoundSub: "Invitación enviada · Se le notificará al publicar",
                removeBtn: "Eliminar",
                feeTitle: "Traer a tu prestamista ahorra dinero",
                feeBody1: "Dado que PML no hace la presentación, ",
                feeBody1Highlight: "no se aplica participación en el interés mensual",
                feeBody1Cont: ". Pagas solamente la suscripción de {subPrice}/mes. El 10% del interés mensual es condonado para tratos invitados.",
                lenderReceivesTitle: "Lo que recibe tu prestamista",
                lenderReceivesBody: "Un correo de PayMyLoan.ai:\n\nAsunto: Marcus Johnson tiene un trato listo para ti\n\n\"Hola — Marcus Johnson, un prestatario que conoces, ha publicado un trato en PayMyLoan y quiere que lo fondees. Puedes revisar todo el trato, hacer una oferta y cerrar — todo en un solo lugar.\"\n\nCTA: Ver el trato de Marcus → el prestamista aterriza directo en la tarjeta del trato, etiquetado a la cuenta de Marcus.",
                noFundTitle: "¿Qué pasa si el prestamista no fondea?",
                noFundBody: "Si tu prestamista invitado no hace una oferta dentro de 7 días, puedes elegir:\n\nOpción A: Abrir el trato al mercado público (aplica estructura estándar de tarifas)\n\nOpción B: Enviar otra invitación a un prestamista distinto\n\nOpción C: Mantener el trato privado y darle seguimiento por tu cuenta"
              },
              view3: {
                label: "Vista 3",
                title: "Landing Page de Marca Compartida — Destino del enlace",
                heroInviter: "está esperando para fondear tu siguiente trato",
                heroEyebrow: "PayMyLoan.ai — Infraestructura para Préstamos Privados",
                heroTitle1: "Publica tu trato.",
                heroTitle2: "John lo fondea.",
                heroTitle3: " Rápido.",
                heroSub: "John Smith tiene un trato reservado para ti en PayMyLoan. Publica tu propiedad en menos de 10 minutos — sin ofertas de la competencia, sin esperas.",
                heroBtn: "Publicar mi trato — es gratis",
                heroFine: "Sin tarjeta de crédito. La suscripción de prestatario comienza al publicar.",
                signupTag: "Invitado por John Smith · Rivera Capital",
                signupTitle: "Crea tu cuenta",
                signupSub: "60 segundos. Sin tarjeta de crédito. Empieza a publicar tu trato.",
                firstName: "Nombre",
                lastName: "Apellido",
                email: "Correo electrónico",
                phone: "Teléfono",
                password: "Contraseña",
                signupBtn: "Crear cuenta y publicar",
                signupFine: "Al crear una cuenta aceptas nuestros Términos de Servicio y Aviso de Privacidad. John Smith será notificado cuando tu trato esté publicado."
              },
              feeTable: {
                title: "Lógica de Tarifas — Invitación Directa vs Coincidencia en el Mercado",
                sub: "El trato se etiqueta al crearse. El motor de tarifas lee la etiqueta automáticamente — sin intervenciones manuales.",
                headers: ["Tarifa", "Mercado PML", "PML los conectó", "Invitación Directa", "Ya se conocían", "Notas"],
                rows: [
                  { fee: "Suscripción de {subPrice}/mes", match: "Sí", invite: "Sí", notes: "Siempre — el prestatario paga la infraestructura de cualquier modo" },
                  { fee: "Reporte de perfil del prestatario {verifyFee}", match: "Si el prestamista la requiere", invite: "Si el prestamista la requiere", notes: "El prestamista decide requerirla — es su elección en ambos flujos" },
                  // TODO(v1.14): se quitó la fila de la tarifa de conexión del 1% (ya no hay closing fee). Texto de la tarifa de plataforma ($999) pendiente de Bossman / Brenda.
                  { fee: "10% del interés mensual", match: "Sí — mensual", invite: "Condonada", notes: "Misma lógica — sin matchmaking, no hay tarifa de matchmaking" }
                ],
                specTitle: "Especificación para Desarrolladores — Etiqueta de Origen del Trato",
                specs: [
                  { key: "Campo", val: "deal.source" },
                  { key: "Valores", val: "platform_match · lender_invite · borrower_invite" },
                  { key: "Fijado en", val: "Creación del trato — autoetiquetado vía enlace de invitación o campo de correo del prestatario. Por defecto = platform_match" },
                  { key: "Leído desde", val: "El motor de tarifas lee deal.source antes de calcular conexiones o interés" },
                  { key: "Formato del enlace", val: "paymyloan.ai/invite/[usuario]-[token] — pasa inviter_id como parámetro de la URL" },
                  { key: "Campo de correo", val: "El prestatario ingresa correo en el paso de publicar → PML envía correo → si el prestamista se registra y fondea = etiqueta borrower_invite" },
                  { key: "Regla de respaldo", val: "Si el prestamista invitado no fondea en 7 días y el prestatario abre al mercado → se re-etiqueta como platform_match y aplica la estructura estándar de tarifas" }
                ]
              }
            },
            extensionRequest: {
              title: "Solicitar Extensión de Préstamo",
              subtitle: "{address} · El préstamo vence el {date}",
              maturityBanner: {
                title: "Vencimiento en 60 días — {date}",
                sub: "Si necesitas más tiempo para vender o refinanciar, solicita una extensión ahora. Tu prestamista debe aprobarla. Ambas partes firman una fecha de vencimiento modificada."
              },
              loanCard: {
                title: "Resumen del préstamo actual",
                property: "Propiedad",
                lender: "Prestamista",
                balance: "Saldo",
                rate: "Tasa",
                currentMaturity: "Vencimiento actual",
                monthlyPayment: "Pago mensual"
              },
              requestCard: {
                title: "¿Cuánto tiempo necesitas?",
                sub: "Selecciona un período de extensión. El prestamista puede aprobar, contraofertar o rechazar. Las tarifas de extensión se negocian directamente con tu prestamista — PML facilita el acuerdo.",
                termDisplay: {
                  termLabel: "Plazo de extensión",
                  termNote: "Igual al plazo original del préstamo",
                  rate: "Tasa",
                  monthly: "Pago mensual",
                  newMaturity: "Nuevo vencimiento"
                },
                reasonLabel: "Motivo de la solicitud de extensión",
                reasonPh: "Explica tu situación — ej. el refinanciamiento está en progreso, el comprador está bajo contrato pero el cierre se retrasó...",
                noteBox: "Una vez que envíes, tu prestamista recibirá una notificación y podrá aprobar, contraofertar o rechazar dentro de la plataforma. Si se aprueba, ambas partes firman electrónicamente un acuerdo de vencimiento modificado y las tarifas se cobran al cierre de la extensión.",
                feeSummary: {
                  newMaturity: "Nueva fecha de vencimiento",
                  addMonths: "Meses adicionales",
                  monthlyContinues: "Pago mensual (continúa)"
                },
                extFeeBox: {
                  sectionTitle: "Tarifas de extensión — pagaderas al cierre de la extensión",
                  title: "Desglose de tarifas",
                  pmlFee: "Tarifa de plataforma PML ({extFeePercent}% del saldo del préstamo)",
                  pmlFeeNote: "Cobrada vía estado de liquidación al cierre de la extensión",
                  lenderFee: "Tarifa de extensión del prestamista (fijada por él)",
                  lenderFeeNote: "1 pt sugerido · negociado con prestamista · pagado al cierre de la ext.",
                  achFee: "Tarifa de procesamiento ACH / transferencia",
                  achFeeNote: "Pagada por el prestatario",
                  totalLabel: "Total estimado de tarifas al cierre de extensión"
                },
                feeNoteBox: "Todas las tarifas de extensión son pagadas por el prestatario. La tarifa del {extFeePercent}% de PML se cobra a través del estado de liquidación al cierre de la extensión — mismo proceso que el préstamo original. Las tarifas de extensión del prestamista son fijadas por el prestamista y pueden variar. Los montos finales se confirman cuando el prestamista aprueba la extensión.",
                esign: {
                  title: "Autorización + firma electrónica requerida",
                  checks: [
                    "Solicito una extensión de 12 meses de mi préstamo a la misma tasa (11.5%), mismo pago mensual ($1,104.17), y mismos términos que el acuerdo original.",
                    "Autorizo a PayMyLoan, LLC a cobrar la tarifa de plataforma PML del {extFeePercent}% del saldo pendiente vía ACH automáticamente tras la aprobación del prestamista — no se requiere ninguna acción adicional de mi parte.",
                    "Entiendo que la tarifa de extensión del prestamista de $1,150.00 (1 pt) y la tarifa ACH de $25.00 también se cobrarán al cierre de la extensión vía estado de liquidación o ACH según aplique.",
                    "Entiendo que una vez que el prestamista apruebe esta solicitud, se generará automáticamente un nuevo calendario de pagos de 12 meses a partir de la nueva fecha de vencimiento del 22 de Septiembre de 2028.",
                    "Acepto que la falta de pago bajo el plazo extendido será registrada en mi score de prestatario de PML."
                  ],
                  sigLabel: "Escribe tu nombre legal completo para firmar",
                  sigPh: "Ej. Marcus Johnson",
                  dateLabel: "Fecha",
                  note: "Al escribir tu nombre arriba y hacer clic en Enviar, estás firmando electrónicamente esta solicitud de extensión y autorización de tarifas de acuerdo con la Ley E-SIGN y UETA. Esta es una autorización legalmente vinculante."
                },
                submitBtn: "Firmar y enviar solicitud de extensión al prestamista",
                submitting: "Enviando..."
              }
            },
            drawRequest: {
              title: "Solicitud de Retiro (Draw)",
              subtitle: "Solicita un retiro para remodelación a tu prestamista",
              versionBadge: "Versión 1.0 — Proceso Manual de Retiros",
              notice: {
                title: "Cómo funcionan los retiros en la Versión 1.0",
                body: "Contacta a tu prestamista directamente para solicitar un retiro — por teléfono, texto o correo electrónico. Una vez que tu prestamista apruebe y transfiera los fondos, registra el retiro aquí para que el saldo de tu préstamo se mantenga exacto.<br><br>La gestión automatizada completa de retiros (subida de fotos, listas de verificación por etapa, aprobación con un clic, desembolso ACH) llegará en una futura versión."
              },
              summary: {
                subtitle: "Préstamo puente activo — rastreo de retiros",
                drawsUsed: "Retiros usados",
                drawsRemaining: "Retiros restantes",
                holdbackReleased: "Fondo liberado",
                holdbackRemaining: "Fondo restante",
                lender: "Prestamista",
                lenderContact: "Contacto del prestamista",
                loanBalance: "Saldo del préstamo",
                totalHoldback: "Total retenido (rehab)",
                maxDraws: "Máx retiros permitidos"
              },
              form: {
                title: "Registrar un retiro completado",
                sub: "¿Ya hablaste con tu prestamista y recibiste los fondos? Regístralo aquí para mantener tu saldo al día.",
                drawNum: "Número de retiro",
                amount: "Monto recibido ($)",
                date: "Fecha de recepción",
                approvedVia: "Aprobado por el prestamista vía",
                workCompleted: "Trabajo completado (descripción breve)",
                cancel: "Cancelar",
                submit: "Registrar retiro",
                submitting: "Registrando...",
                optionsApproved: ["Llamada telefónica", "Mensaje de texto", "Correo electrónico", "En persona"],
                phAmount: "ej. 5000",
                phWork: "ej. Estructura completada, plomería básica e instalación eléctrica en la planta principal."
              },
              history: {
                title: "Historial de retiros",
                logged: "Registrado",
                pending: "Pendiente",
                notRequested: "Aún no solicitado"
              },
              contactCard: {
                title: "¿Necesitas solicitar un retiro?",
                sub: "Contacta a tu prestamista directamente. PML le notificará que viene una solicitud en camino.",
                lender: "Prestamista",
                email: "Correo",
                phone: "Teléfono",
                notifyBtn: "Notificar al prestamista que necesito un retiro",
                successAlert: "¡El prestamista ha sido notificado!"
              }
            },
            closingPrep: {
              banner: {
                title: "Oferta aceptada — carta de compromiso firmada",
                sub: "{lender} se ha comprometido a fondear tu trato en {address}. Completa los pasos a continuación para que podamos llegar al cierre."
              },
              steps: ["Oferta aceptada", "Título y seguro", "Revisar y confirmar", "Cierre"],
              titleCard: {
                title: "Compañía de títulos (Title company)",
                sub: "¿Quién está manejando el cierre? Las instrucciones de transferencia de PML se enviarán aquí.",
                savedLabel: "Compañías guardadas",
                useDiff: "+ Usar una compañía diferente",
                prefilled: "Llenado con tu información guardada. Actualiza si algo cambió.",
                fields: {
                  name: "Nombre de la compañía",
                  agent: "Abogado de cierre / agente",
                  phone: "Teléfono",
                  email: "Correo electrónico",
                  emailHint: "Las instrucciones de transferencia de PML se enviarán aquí automáticamente.",
                  fileNum: "Número de archivo",
                  fileHint: "Asignado por la compañía"
                },
                wireNote: "Las instrucciones para el pago de la tarifa de la plataforma PML se enviarán automáticamente al correo indicado arriba. La compañía de títulos incluirá nuestra tarifa en el estado de liquidación."
              },
              insCard: {
                title: "Seguro",
                sub: "El seguro de la propiedad debe estar vigente antes del cierre.",
                savedLabel: "Aseguradoras guardadas",
                useDiff: "+ Usar una compañía diferente",
                fields: {
                  company: "Compañía de seguros",
                  agent: "Nombre del agente",
                  phone: "Teléfono del agente",
                  email: "Correo del agente",
                  policy: "Número de póliza",
                  policyHint: "si está emitida",
                  coverage: "Monto de cobertura",
                  status: "Estado de la póliza",
                  statusOpts: ["Emitida — póliza activa", "Cotización obtenida — aún no emitida", "En progreso — trabajando en ello"]
                },
                rentCover: {
                  label: "¿Esta propiedad necesita cobertura de pérdida de renta?",
                  sub: "Requerida si la propiedad está rentada o estará ocupada por inquilinos al cierre.",
                  no: "No",
                  yes: "Sí",
                  note: "Hazle saber a tu agente que se requiere cobertura de pérdida de renta. El prestamista puede solicitar prueba de esto antes del cierre."
                }
              },
              reviewCard: {
                title: "Confirma los detalles de cierre",
                sub: "Revisa todo antes de notificar a tu prestamista.",
                blocks: {
                  deal: "Trato",
                  dealFields: { prop: "Propiedad", lender: "Prestamista", amount: "Monto", rate: "Tasa / Plazo" },
                  title: "Compañía de títulos",
                  titleFields: { comp: "Compañía", agent: "Agente", phone: "Teléfono", email: "Correo", wire: "Instrucciones de PML", wireVal: "Se enviarán automáticamente" },
                  ins: "Seguro"
                },
                statuses: {
                  letter: "Carta de compromiso", letterVal: "✓ Firmada",
                  title: "Compañía confirmada", titleVal: "✓ En archivo",
                  ins: "Seguro confirmado",
                  wire: "Instrucciones PML", wireVal: "Enviando",
                  closing: "Fecha de cierre", closingVal: "TBD — fijada por la notaría"
                },
                btn: "Notificar al prestamista — listo para cerrar",
                btnNote: "Tu prestamista será notificado de inmediato. La compañía de títulos recibirá las instrucciones de transferencia de PML en minutos. La fecha de cierre se coordinará entre tú, el prestamista y la notaría.",
                alert: "Prestamista notificado. La compañía de títulos recibirá las instrucciones de transferencia de PML en breve."
              },
              bottomBar: {
                back: "← Atrás",
                step1: "Paso 1 de 2 — Título y seguro",
                step2: "Paso 2 de 2 — Revisión",
                next: "Continuar →",
                review: "Revisar"
              }
            },
            preQualification: {
              badge: "Pre-Calificación de Prestatario",
              steps: ["Info del Trato", "Finanzas", "Antecedentes", "Revisión"],
              titles: [
                "Cuéntanos sobre tu trato",
                "Finanzas del trato",
                "Tus antecedentes",
                "Revisar y enviar"
              ],
              subs: [
                "Esto ayuda a los prestamistas a evaluar tu solicitud. Toma unos 2 minutos.",
                "Los prestamistas usan estos números para calcular el LTV y evaluar el trato.",
                "Unas breves preguntas sobre tu experiencia y situación financiera.",
                "¿Todo se ve bien? Envía para obtener tu insignia de pre-calificación."
              ],
              step1: {
                address: "Dirección de la propiedad",
                addressPh: "123 Main St, Memphis, TN 38111",
                amount: "Monto del préstamo solicitado",
                term: "Plazo del préstamo necesario",
                termSelect: "Selecciona el plazo",
                exit: "Estrategia de salida",
                exits: [
                  { title: "Vender la propiedad", sub: "Fix and flip — vender después de remodelar" },
                  { title: "Refinanciar", sub: "Refinanciar a largo plazo tras estabilización" },
                  { title: "Financiamiento de dueño", sub: "Vender a un comprador final usando seller financing" }
                ]
              },
              step2: {
                purchasePrice: "Precio de compra",
                arv: "Valor estimado (ARV)",
                arvHint: "Tu valor estimado después de la remodelación.",
                rehab: "Presupuesto de remodelación",
                downPayment: "Enganche disponible",
                condition: "Condición actual de la propiedad",
                conditionSelect: "Selecciona la condición",
                conditions: [
                  "Lista para mudarse — solo actualizaciones cosméticas",
                  "Remodelación ligera — pintura, pisos, accesorios",
                  "Remodelación media — cocina, baños, sistemas",
                  "Remodelación profunda — estructural, demolición total"
                ]
              },
              step3: {
                experience: "¿Cuántos tratos has cerrado?",
                expSelect: "Selecciona tu experiencia",
                exps: ["Este es mi primer trato", "1 - 3 tratos", "4 - 10 tratos", "11 - 25 tratos", "25+ tratos"],
                credit: "Rango de score de crédito estimado",
                creditSelect: "Selecciona rango",
                creditHint: "Auto-reportado. Sin revisión (hard pull). No afecta tu score.",
                credits: ["Menos de 580", "580 - 619", "620 - 659", "660 - 699", "700 - 739", "740+"],
                entity: "¿Tienes una entidad activa para este trato?",
                entitySelect: "Seleccionar",
                entities: ["Sí — LLC", "Sí — Corporación", "Sí — Fideicomiso (Land trust)", "No — compra a título personal"],
                bankruptcy: "¿Alguna bancarrota o ejecución hipotecaria activa?",
                bankSelect: "Seleccionar",
                bankruptcies: ["No", "Sí — bancarrota (activa)", "Sí — ejecución hipotecaria (activa)"]
              },
              step4: {
            desc: "Revisa tu información de pre-calificación. Una vez enviada, tu trato será visible para los prestamistas con una insignia de verificado.",
            blocks: ["Trato", "Finanzas", "Antecedentes"],
            badgeTitle: "Prestatario Pre-Calificado",
            badgeSub: "Esta insignia aparecerá en el listado de tu trato para que los prestamistas vean que has sido verificado."
          },
          buttons: {
            back: "Atrás",
            next: "Continuar",
            submit: "Enviar pre-calificación",
            submitting: "Enviando..."
          }
        },
        dealPage: {
          back: "← Volver a explorar",
          badges: { bridge: "Préstamo puente", verified: "Prestatario verificado" },
          posted: "Publicado Sept 18, 2026 · hace 3 días",
          cards: { numbers: "Números del trato", details: "Detalles del trato", borrower: "Prestatario" },
          metrics: { requested: "Monto solicitado", price: "Precio de compra", rehab: "Ppto. Remodelación", arv: "ARV", profit: "Ganancia (est)", ltv: "LTV" },
          details: { typeLabel: "Tipo de préstamo", typeVal: "Puente — fix & flip", termLabel: "Plazo solicitado", termVal: "12 meses", rateLabel: "Tasa máxima aceptada", rateVal: "14%", propTypeLabel: "Tipo de propiedad", propTypeVal: "Residencial unifamiliar", bedsLabel: "Habitaciones / Baños", bedsVal: "3 hab / 2 baños", sqftLabel: "Pies cuadrados", sqftVal: "1,450 sq ft", exitLabel: "Estrategia de salida", exitVal: "Vender tras remodelar", holdbackLabel: "Retención de rehab", holdbackVal: "A discreción del prestamista", closeLabel: "Tiempo de cierre", closeVal: "30 días" },
          borrower: { memberSince: "Memphis, TN · Miembro desde 2024", closed: "7 tratos cerrados", bizVerified: "Negocio verificado", idVerified: "Identidad verificada" },
          offer: { title: "Enviar una oferta", sub: "Define tus términos y envía directo al prestatario.", maxRateLabel: "Tasa máx (prestatario)", termLabel: "Plazo", makeOffer: "Hacer una oferta", saveDeal: "Guardar trato", count: "1 oferta ya enviada en este trato" },
          lockedModal: { gotIt: "Entendido", contractTitle: "Contrato Principal", contractDesc: "El acuerdo maestro de tu prestamo se autogenerara aqui en cuanto aceptes una de las ofertas recibidas.", commitmentTitle: "Carta de Compromiso", commitmentDesc: "El desglose oficial de tus costos. Estara disponible para descarga en formato PDF una vez que el contrato se active, detallando tu pago mensual, el 'per diem' y las tarifas exactas.", insuranceTitle: "Prueba de Seguro", insuranceDesc: "Archivo legal requerido para el fondeo. El prestamista habilitara la Boveda de Documentos (Document Vault) para que lo cargues una vez que el proceso formal de cierre comience.", warrantyTitle: "Escritura de Garantia", warrantyDesc: "Archivo legal requerido para el fondeo. El prestamista habilitara la Boveda de Documentos (Document Vault) para que lo cargues una vez que el proceso formal de cierre comience.", trustTitle: "Escritura de Fideicomiso", trustDesc: "Archivo legal requerido para el fondeo. El prestamista habilitara la Boveda de Documentos (Document Vault) para que lo cargues una vez que el proceso formal de cierre comience.", settlementTitle: "Estado de Liquidacion", settlementDesc: "Archivo legal requerido para el fondeo. El prestamista habilitara la Boveda de Documentos (Document Vault) para que lo cargues una vez que el proceso formal de cierre comience.", textsTitle: "Mensajeria Segura PML", textsDesc: "Por tu seguridad y para mantener un registro auditable, toda la comunicacion se centraliza aqui. El chat se activara al iniciar una negociacion. El intercambio de correos externos no esta permitido.", offersTitle: "Panel de Negociacion", offersDesc: "Se habilitara en cuanto recibas la primera cotizacion. Aqui compararas tasas, plazos y enviaras contraofertas a los prestamistas interesados.", insContactTitle: "Asignacion de Seguro", insContactDesc: "Podras vincular a tu proveedor de confianza desde tu Directorio de Contactos en cuanto el trato avance a la fase de Preparacion de Cierre (Closing Prep).", titleContactTitle: "Asignacion de Titulos", titleContactDesc: "Podras vincular a tu proveedor de confianza desde tu Directorio de Contactos en cuanto el trato avance a la fase de Preparacion de Cierre (Closing Prep).", bkContactTitle: "Asignacion de Contador", bkContactDesc: "Podras vincular a tu proveedor de confianza desde tu Directorio de Contactos en cuanto el trato avance a la fase de Preparacion de Cierre (Closing Prep)." }
        }
};
