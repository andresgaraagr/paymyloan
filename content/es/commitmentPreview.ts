// Vista previa de la carta compromiso (pantalla 08 del analyzer v1.4).
// "page": textos de la pagina, en el idioma del sitio.
// "letter": la carta en si; se muestra en el idioma elegido con su propio switch
// (un solo idioma por carta). Texto de la plantilla en vivo del mockup, tal cual.
export const commitmentPreview = {
  commitmentPreview: {
    page: {
      back: "Volver al contrato",
      title: "Vista previa de la carta de compromiso",
      viewOnly: "Solo lectura: en esta página no se guarda, envía ni firma nada.",
      loading: "Cargando contrato…",
      errorTitle: "No se pudo cargar el contrato",
      retry: "Intentar de nuevo",
    },
    letter: {
      toolbarTitle: "Carta de compromiso",
      status: "BORRADOR · NO EMITIDO",
      language: "Idioma de la carta",
      languages: { en: "English", es: "Español" },
      title: "CARTA DE COMPROMISO",
      date: "Fecha",
      ref: "Ref",
      borrower: "Prestatario",
      property: "Propiedad",
      withheldBorrower: "Reservado",
      withheldProperty: "Reservada",
      empty: "—",
      termUnit: "meses",
      terms: {
        loanAmount: "Importe del préstamo",
        interestRate: "Tasa de interés",
        term: "Plazo",
        points: "Puntos",
        closingDate: "Fecha de cierre",
        property: "Propiedad",
      },
      prepared: "Preparado con paymyloan.ai",
      contingenciesTitle: "Contingencias",
      contingencies:
        "Este compromiso está sujeto a que el prestatario cumpla con los requisitos de calificación del prestamista, incluidos, entre otros, la revisión del puntaje de crédito y la verificación de la entidad prestataria; a que la propiedad tenga un título libre y comercializable, con un compromiso de título aceptable para el prestamista; y a que el prestatario presente comprobante del seguro requerido.",
      conditionsTitle: "Condiciones",
      conditionsInstruction: "El prestamista establece las condiciones de abajo. Escribe \"N/A\" en las que no apliquen.",
      blank: "___",
      conditions: [
        { title: "Vencimiento:", text: "Esta carta vence el {fill}, salvo que ambas partes la firmen antes.", fill: "[A COMPLETAR POR EL PRESTAMISTA: fecha]" },
        { title: "Avalúo o valuación:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA]" },
        { title: "Título:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA: requisitos de informe de título y seguro de título]" },
        { title: "Seguro:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA: cobertura requerida y datos del beneficiario de pérdidas]" },
        { title: "Documentos del prestatario:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA: documentos de la entidad, de la propiedad y financieros requeridos]" },
        { title: "Cierre:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA: condiciones de cierre y compañía de título o escrow]" },
        { title: "Documentos del préstamo a redactar por la compañía de título, incluidos, entre otros:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA: documentos del préstamo que redactará la compañía de título o de cierre]" },
        { title: "Prórroga:", text: "{blank} prórroga(s) de {blank} meses cada una, con una comisión del {blank}% del importe del préstamo, a una tasa de interés del {blank}%, si el préstamo está al corriente.", fill: "" },
        { title: "Otras condiciones:", text: "{fill}", fill: "[A COMPLETAR POR EL PRESTAMISTA]" },
      ],
      disclosuresTitle: "Divulgaciones",
      disclosures:
        "Preparado con paymyloan.ai. PayMyLoan, LLC solo proporciona el software. PayMyLoan, LLC no es parte de esta carta ni de ningún préstamo. No es banco, prestamista, corredor hipotecario, originador de préstamos ni administrador de préstamos. El prestamista decide sobre su propio préstamo. El prestatario y el prestamista son responsables de estos términos.",
      signature: {
        lender: "Prestamista",
        borrower: "Prestatario",
        line: "Firma",
        nameTitle: "Nombre, Cargo",
        namePlaceholder: "[NOMBRE, CARGO]",
        date: "Fecha:",
      },
      qrAlt: "Espacio para el código QR · paymyloan.ai",
      site: "Sitio de PayMyLoan",
      visit: "Visitar paymyloan.ai",
      page: "Página 1 de 1 · BORRADOR NO EMITIDO",
    },
  },
};
