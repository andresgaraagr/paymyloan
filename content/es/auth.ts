export const auth = {
  form: {
    title: "Crea tu cuenta",
    subtitle: "Crea tu cuenta para empezar tu 1er trato o unirte como prestamista.",
    // Handoff v1.2 (demo 6-nov) + catálogo v1.14. Los $99 son {subPrice} (los manda el back).
    priceBorrower: "{starterMonthly}/mes hasta tu primer pitch de préstamo, luego {subPrice}/mes. Se requiere tarjeta en el siguiente paso. Cancela cuando quieras antes de tu fecha de cobro.",
    priceLender: "Los prestamistas no tienen costo mensual actual. No se requiere tarjeta.",
    existingLine: "Los prestamistas no pagan por relaciones que ya tienen.",
    existingInfo: "Para relaciones existentes. Consulta los Términos de servicio.",
    existingAria: "Sobre relaciones existentes",
    submitBorrower: "Empieza tu 1er trato 👊",
    submitLender: "Crear mi cuenta de prestamista",
    intents: [
      { value: "borrower", label: "Tengo un trato", hint: "Prestatario" },
      { value: "lender", label: "Tengo capital", hint: "Prestamista" }
    ],
    firstName: "Nombre",
    firstNamePh: "Juan",
    lastName: "Apellido",
    lastNamePh: "Perez",
    email: "Correo electronico",
    emailPh: "juan@ejemplo.com",
    phone: "Telefono celular",
    phonePh: "(901) 555-0100",
    phoneHint: "Para alertas de tratos y seguridad de la cuenta.",
    password: "Contraseña",
    passwordPh: "Al menos 8 caracteres",
    submit: "Crear cuenta",
    submitting: "Creando...",
    or: "o",
    googleAuth: "Continuar con Google",
    termsPre: "Al crear una cuenta, aceptas nuestros ",
    termsLink: "Terminos de Servicio",
    termsAnd: " y ",
    privacyLink: "Aviso de Privacidad",
    termsPost: ".",
    haveAccount: "¿Ya tienes cuenta?",
    login: "Inicia sesion",
    errors: {
      summary: "Revisa los campos marcados.",
      firstName: "Ingresa tu nombre.",
      lastName: "Ingresa tu apellido.",
      email: "Ingresa un correo valido.",
      phone: "Ingresa un telefono de 10 digitos.",
      password: "Usa de 8 a 72 caracteres, con al menos una mayúscula y un número.",
      intent: "Elige tu tipo de cuenta.",
      submit: "Error al crear la cuenta. Intenta de nuevo.",
    },
    success: {
      title: "Revisa tu correo",
      subtitle: "Enviamos un enlace de confirmacion a",
      step1Pre: "Abre el correo de ",
      step1Bold: "PayMyLoan.ai",
      step2Pre: "Haz clic en ",
      step2Bold: "Confirmar mi correo electronico",
      step3: "Seras llevado directamente a tu panel",
      resend: "Reenviar correo de confirmacion",
      resendDone: "¡Enviado!",
      spamPre: "¿No lo encuentras? Revisa tu ",
      spamBold: "carpeta de spam",
      spamPost: " y marcanos como seguros.",
      again: "Usar otro correo"
    }
  },

  loginPage: {
    title: "Inicia sesión",
    subtitle: "Ingresa tus credenciales para administrar préstamos.",
    cardTitle: "ACCESO SEGURO",
    emailLabel: "Correo electrónico",
    emailPlaceholder: "correo@ejemplo.com",
    passwordLabel: "Contraseña",
    passwordPlaceholder: "Ingresa tu contraseña",
    submit: "INGRESAR",
    forgot: "OLVIDÉ MI CONTRASEÑA",
    back: "VOLVER AL INICIO",
    noAccount: "¿Aún no tienes cuenta?",
    signup: "Sé de los primeros en registrarte",
    processing: "Procesando...",
    twoFactorTitle: "VERIFICACIÓN 2FA",
    twoFactorDesc: "Ingresa el código de 6 dígitos de tu aplicación autenticadora o un código de recuperación.",
    twoFactorLabel: "Código de verificación",
    twoFactorPlaceholder: "Ej. 123456",
    twoFactorVerifying: "Verificando...",
    twoFactorConfirm: "CONFIRMAR",
    twoFactorCancel: "Cancelar",
    errorDefault: "Error al iniciar sesión",
    error2FA: "Código 2FA incorrecto o expirado",
    errorNetwork: "Error de red desconocido",
    roleSelector: {
      title: "Elige tu panel",
      subtitle: "Tu cuenta tiene perfiles activos de prestamista y prestatario. ¿A cuál deseas ingresar ahora?",
      lenderTitle: "Panel de Prestamista",
      lenderDesc: "Explora tratos, gestiona préstamos activos y revisa tus ofertas.",
      borrowerTitle: "Panel de Prestatario",
      borrowerDesc: "Publica tratos, revisa tus contratos y administra tus pagos.",
      switchHint: "Podrás cambiar de panel en cualquier momento desde la barra superior.",
      logout: "Cerrar sesión",
    },
  },

  verifyEmail: {
    borrower: {
      title: "Correo confirmado",
      sub: "Tu cuenta esta activa. Publica tu primer trato y comienza a recibir fondeo.",
      nextTitle: "Tus siguientes pasos",
      steps: [
        { title: "Publica tu primer trato", desc: "ingresa los detalles, ARV, monto del prestamo y plazos" },
        { title: "Configura tu perfil", desc: "agrega informacion de tu entidad e historial para generar confianza" },
        { title: "Espera ofertas", desc: "los prestamistas revisarán tu trato y te harán ofertas" }
      ],
      btnPrimary: "Publicar mi primer trato",
      btnSecondary: "Ir al panel de control"
    },
    lender: {
      title: "Correo confirmado",
      sub: "Tu cuenta de prestamista esta activa. Explora tratos y pon tu capital a trabajar.",
      badge: "Prestar en PayMyLoan no tiene costo mensual actual.",
      nextTitle: "Tus siguientes pasos",
      steps: [
        { title: "Configura tus preferencias", desc: "mercados, tipos de trato, rango de tasas, LTV maximo" },
        { title: "Explora tratos", desc: "ve tratos activos que coincidan con tus criterios" },
        { title: "Haz una oferta", desc: "envia tus terminos y conecta con un prestatario" }
      ],
      btnPrimary: "Explorar tratos ahora",
      btnSecondary: "Configurar preferencias primero"
    },
    expired: {
      title: "Enlace expirado",
      sub: "Tu enlace de verificacion expiro despues de 72 horas. Solicita uno nuevo abajo (tu informacion esta a salvo).",
      emailPh: "Ingresa tu correo electronico",
      btnPrimary: "Enviar nuevo enlace",
      btnSecondary: "Volver al inicio de sesion",
      sentAlert: "Nuevo enlace enviado a"
    },
    already: {
      title: "Ya verificado",
      sub: "Este correo electronico ya ha sido confirmado. Inicia sesion para acceder a tu cuenta.",
      btnPrimary: "Iniciar sesion"
    }
  },
  
  preRegister: {
    alreadyAccount: "¿Ya tienes acceso?",
    login: "Inicia sesión",
    successTitle: "¡Estás en la lista!",
    successDesc1: "Gracias por tu interés en PayMyLoan.ai. Te hemos añadido a nuestra lista de acceso anticipado.",
    successDesc2: "Te notificaremos tan pronto como tu cuenta esté lista para ser activada.",
    backHome: "Volver al inicio",
    title: "Acceso Anticipado",
    subtitle: "Regístrate para obtener acceso prioritario cuando lancemos nuestra plataforma.",
    processing: "Procesando...",
    submitBtn: "Unirse a la lista de espera"
  }
};
