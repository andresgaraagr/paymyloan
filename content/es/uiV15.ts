/** Bóveda del prestatario y CRM de prestamistas (v1.15). Spec UI-06; sin datos inventados. */
export const uiV15 = {
  vault: {
    title: "Bóveda",
    // Antes en pantalla: "El servidor todavía no guarda estos espacios ni sus fechas."
    sub: "Tu archivo reutilizable: se sube una vez y se usa en varios tratos.",
    slots: [
      {
        id: "id",
        name: "Identificación oficial con foto",
        stores: "Licencia de conducir, pasaporte u otra identificación oficial con foto vigente. Debe seguir vigente hasta el fondeo.",
        rule: "Queda vencida en la fecha de vencimiento impresa en la identificación.",
        optional: false,
      },
      {
        id: "entity",
        name: "Documentos de la entidad",
        stores: "Acta o certificado de constitución, acuerdo operativo (o estatutos, contrato de sociedad o fideicomiso), carta del EIN, certificado de buena reputación y lista de propietarios o firmantes autorizados.",
        rule: "No vence. El certificado de buena reputación se actualiza cuando se necesita uno nuevo. El acuerdo operativo y el acta solo quedan desactualizados si se reemplazan.",
        optional: false,
      },
      {
        id: "track",
        name: "Historial de proyectos",
        stores: "Cronograma de experiencia: propiedad, fechas, rol, compra, venta o refinanciamiento, y si estabas en el título. Comprobantes: estados de liquidación, HUD-1 o documentos de refinanciamiento.",
        rule: "Si falta un comprobante, el historial queda incompleto, no vencido. Se agrega una fila cuando termina un proyecto.",
        optional: false,
      },
      {
        id: "liquidity",
        name: "Liquidez",
        // Antes en pantalla: "Plaid es la fuente prevista y todavía no está conectado; subir el PDF es la alternativa."
        stores: "Estados de cuenta y saldos bancarios.",
        // Propuesta pendiente de Bossman: marcarla desactualizada 30 días después de la fecha de cierre del estado de cuenta. Todavía no está decidido.
        rule: "",
        optional: false,
      },
      {
        id: "insurance",
        name: "Seguros",
        stores: "Contacto de tu agente y certificados reutilizables, como el COI del contratista o una póliza paraguas. Los binders de cada trato van en el paquete de la propiedad.",
        rule: "Queda vencido en la fecha de vencimiento de la póliza.",
        optional: false,
      },
      {
        id: "bpr",
        name: "Borrower profile report",
        stores: "Opcional, pago único de $99. Solo se comparte con un prestamista después del acceso de doble cerrojo.",
        rule: "Sigue la fecha del reporte del proveedor. No se define una vigencia propia.",
        optional: true,
      },
      {
        id: "pfs",
        name: "Estado financiero personal / lista REO",
        stores: "Activos, otras propiedades y pasivos, cuando un prestamista pide una visión global.",
        rule: "Se actualiza cuando cambian los números o cuando una consulta queda desactualizada.",
        optional: true,
      },
      {
        id: "lph",
        name: "Historial de pagos del préstamo (Ruta B)",
        stores: "PDF firmado del historial de pagos, para un refinanciamiento de Ruta B cuando el préstamo se fondeó en PML.",
        rule: "Queda desactualizado cuando se registra un nuevo pago o cambia el saldo de liquidación.",
        optional: false,
      },
    ],
    upload: {
      drop: "Arrastra archivos aquí o haz clic para seleccionarlos",
      button: "Cargar archivo",
      anyType: "Cualquier tipo de archivo",
      remove: "Quitar",
      reading: "Cargando",
      loaded: "Agregado",
    },
    dates: {
      id: "Fecha de vencimiento impresa",
      insurance: "Fecha de vencimiento de la póliza",
      liquidity: "Fecha de corte del estado de cuenta",
    },
    plaidButton: "Conectar con Plaid",
    plaidSoon: "Próximamente",
    manualFallback: "Si tu banco no permite la conexión, sube el estado de cuenta aquí.",
    track: {
      add: "Agregar proyecto",
      remove: "Quitar proyecto",
      property: "Propiedad",
      dates: "Fechas",
      role: "Rol",
      deal: "Compra, venta o refinanciamiento",
      onTitle: "Estaba en el título",
      proof: "Comprobante: HUD-1, estado de liquidación o refinanciamiento",
      empty: "Todavía no hay proyectos en la lista.",
      yes: "Sí",
      no: "No",
    },
    insuranceAgent: {
      name: "Nombre del agente",
      phone: "Teléfono",
      email: "Correo",
    },
    generated: {
      bpr: "Este reporte no se sube a mano. Se genera con el pago único de $99.",
      lph: "Este PDF no se sube a mano. Se genera y se firma cuando indicas que estás listo para refinanciar.",
      soon: "Próximamente",
    },
      requiredGroup: "Requeridos",
    optionalGroup: "Opcionales",
    details: "Ver detalle",
    noPriorExits: "Sin salidas previas",
    status: {
      missing: "Falta",
      valid: "Vigente",
      expiring: "Por vencer",
      expired: "Vencido",
      incomplete: "Incompleto",
      soon: "Próximamente",
    },
    readinessRequired: "requeridos",
    readinessOptional: "opcionales",
    empty: "Vacío",
    optional: "Opcional",
    ruleLabel: "Vigencia",
    // Cada espacio muestra su propia regla de vigencia según la especificación. Hoy no hay fechas porque el servidor todavía no las guarda.
    stale: "",
    pendingTitle: "Pendientes de la bóveda",
    // Antes en pantalla: "No hay datos guardados porque el endpoint todavía no existe, así que todos aparecen como faltantes; no hay nada marcado como completo."
    pending: "Espacios requeridos de la bóveda que faltan. Las solicitudes de documentos de prestamistas aparecen en esta misma lista.",
    todoMissing: "Falta",
    todoConditional: "Condicional",
    todos: [
      {
        id: "id",
        name: "Identificación oficial con foto",
        reason: "Tu identificación debe seguir vigente hasta el fondeo.",
        conditional: false,
      },
      {
        id: "entity",
        name: "Documentos de la entidad",
        reason: "Los prestamistas piden el acta constitutiva, el acuerdo operativo y el EIN de la entidad que pide el préstamo.",
        conditional: false,
      },
      {
        id: "liquidity",
        name: "Liquidez",
        reason: "Un analista quiere ver un estado de cuenta o una consulta de liquidez actual.",
        conditional: false,
      },
      {
        id: "track",
        name: "Historial de proyectos",
        reason: "Se requiere cuando declaras proyectos terminados; si es tu primer proyecto, puedes marcar el cronograma sin salidas previas.",
        conditional: true,
      },
    ],
    // La lista de requeridos para hacer pitch es una propuesta pendiente de Bossman y depende de la ruta del trato (compra o refinanciamiento).
    todosNote: "",
    readiness: "Preparación",
    readinessEmpty: "—",
    // El servidor todavía no lo calcula, por eso no se muestra un número.
    readinessNote: "El puntaje es por trato: requeridos completados sobre el total de requeridos, con los opcionales contados aparte.",
    // El botón de pitch no se bloquea aquí: la puerta no se puede aplicar sin los datos guardados de la bóveda, y la lista de requeridos sigue siendo una propuesta.
    gate: "",
    vom: "Historial de pagos del préstamo (Ruta B) con PDF firmado",
    plaid: "Liquidez con Plaid",
    // El proveedor de firma y Plaid no están conectados.
    notBuilt: "Próximamente.",
  },
  crm: {
    title: "Ficha del contacto",
    permissions: "Permisos por trato",
    activity: "Actividad",
    requests: "Pedidos de documento",
    pipeline: "Pipeline",
    // No hay endpoint de ficha, permisos, actividad ni pipeline.
    empty: "Próximamente.",
    borrowerTitle: "CRM de prestamistas",
    // Vacío hasta que exista el endpoint.
    borrowerSub: "Tu libreta de prestamistas: ficha de cada contacto, permisos por trato, actividad, pedidos de documento y pipeline.",
  },
  // El enlace de invitación de esta pantalla todavía no es un token real. No se guarda un prestamista de prueba.
  invite: "",
};
