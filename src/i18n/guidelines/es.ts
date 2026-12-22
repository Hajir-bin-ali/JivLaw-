import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesEs: CommunityGuidelinesTranslation = {
  heroBadge: 'Estándares Globales de Seguridad Comunitaria',
  heroOfficialUpdate: 'Política Oficial de JivLaw',
  heroTitle: 'Normas de la Comunidad de JivLaw',
  heroDescription:
    'Estas normas mantienen a JivLaw como un espacio seguro, inclusivo y creativo que respeta la ley y los derechos de todos los usuarios. Todas las reglas se aplican de forma justa, transparente y coherente para creadores y espectadores.',
  menuDesc: 'Reglas de seguridad, reportes, moderación y sanciones de la comunidad',
  searchPlaceholder: 'Buscar temas (ej. derechos de autor, transmisión en vivo, apelaciones, spam)...',
  searchAria: 'Buscar temas de las Normas de la Comunidad',
  clearSearchAria: 'Borrar búsqueda',
  quickNavHeading: 'Navegación Rápida ({count} Categorías)',
  emptySearchTitle: 'No se encontraron temas',
  emptySearchHint:
    'Prueba otra palabra clave como "violencia", "derechos de autor", "reportar" o "sanciones".',
  showAllCategoriesBtn: 'Mostrar Todas las Categorías',
  sectionPrefix: 'SECCIÓN',
  allowedExamplesTitle: 'Ejemplos Permitidos',
  prohibitedExamplesTitle: 'Ejemplos de Infracción',
  footerCommitment:
    'Al utilizar los servicios de JivLaw, todos los usuarios se comprometen a mantener la ética comunitaria, respetar a otros creadores y cumplir las leyes vigentes.',
  backToTopBtn: 'Volver Arriba',
  defaultBackLabel: 'Volver',
  backToProfileBtn: 'Volver al Perfil',
  backToSettingsBtn: 'Volver a Configuración',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Contenido Permitido y Prohibido',
      subtitle: 'Estándares esenciales de creatividad, seguridad pública e integridad de JivLaw.',
      summary:
        'JivLaw fomenta la expresión creativa auténtica, informativa, entretenida y respetuosa. Ningún contenido publicado debe poner en peligro la seguridad física, psicológica o legal de otros usuarios.',
      details: [
        'Se recomiendan videos educativos, arte, música, comedia, cocina, vlogs diarios, deportes y reseñas siempre que cumplan la ley.',
        'Se eliminará el contenido que promueva autolesiones, desinformación médica o de emergencias potencialmente mortal o productos ilícitos.',
      ],
      allowedExamples: [
        'Tutoriales creativos, educación en alfabetización digital, baile o cobertura de eventos comunitarios locales.',
        'Contenido de entretenimiento y retos seguros que no provoquen lesiones ni daños a bienes públicos.',
      ],
      prohibitedExamples: [
        'Retos peligrosos (juegos de asfixia, conducción temeraria o uso de fuego en zonas de riesgo).',
        'Falsas curas médicas que desalienten la atención de urgencia o difusión de bulos sobre desastres.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Acoso, Intimidación, Amenazas y Violencia',
      subtitle: 'Protección de la dignidad humana y la seguridad personal.',
      summary:
        'JivLaw prohíbe cualquier forma de acoso escolar o ciberacoso, hostigamiento dirigido, intimidación, doxxing, extorsión y apología de la violencia o autolesión.',
      details: [
        'No ataques repetidamente a otras personas o creadores mediante videos, Dúos/Stitch ofensivos, comentarios o mensajes privados.',
        'Divulgar datos personales sensibles sin permiso (dirección, documento de identidad, datos bancarios o teléfono privado) es una falta grave.',
        'No se permite contenido con violencia extrema, maltrato animal ni incitación al suicidio.',
      ],
      allowedExamples: [
        'Crítica constructiva hacia obras públicas, políticas o fenómenos sociales sin ataques personales ni amenazas.',
        'Campañas de concienciación sobre salud mental y apoyo a víctimas de acoso.',
      ],
      prohibitedExamples: [
        'Amenazar la integridad física de alguien en comentarios o incitar a seguidores a atacar una cuenta (brigading).',
        'Filtrar el domicilio o número privado de otro usuario sin autorización (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografía y Contenido Sexual Prohibido',
      subtitle: 'Mantener JivLaw seguro y apto para el público general.',
      summary:
        'La pornografía explícita, actos sexuales, fetichismo sexual, servicios de prostitución y difusión de material íntimo sin consentimiento (incluidos deepfakes con IA) están estrictamente prohibidos.',
      details: [
        'Los desnudos explícitos y la representación de actos sexuales están prohibidos en videos, fotos de perfil, portadas y directos.',
        'Incluye invitaciones o enlaces a servicios sexuales pagos y contenido explícito de terceros.',
        'Compartir imágenes o videos íntimos sin consentimiento conlleva la eliminación permanente de la cuenta.',
      ],
      allowedExamples: [
        'Educación sobre salud reproductiva presentada de manera científica y no explícita.',
        'Documentación de arte clásico, deportes acuáticos o moda adecuada en contexto público.',
      ],
      prohibitedExamples: [
        'Videos o imágenes con desnudez explícita, escenas sexuales o audio/texto erótico explícito.',
        'Promoción de servicios sexuales de acompañamiento en la biografía, descripción o mensajes directos.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Protección Infantil y Seguridad del Usuario',
      subtitle: 'Política de tolerancia cero para proteger a los menores.',
      summary:
        'JivLaw aplica tolerancia cero frente a cualquier forma de explotación infantil, abuso sexual infantil (CSAE/CSAM), grooming o contenido que ponga en riesgo a menores.',
      details: [
        'Cualquier material que sexualice a menores —incluidas imágenes, animaciones, textos o enlaces— será eliminado de inmediato y reportado a las autoridades legales.',
        'Está prohibido contactar a menores para persuadirlos, extorsionarlos o pedir material privado.',
        'Los menores no pueden participar en contenidos con peligro físico, consumo de sustancias prohibidas o explotación comercial.',
      ],
      allowedExamples: [
        'Contenido familiar, actividades educativas y talentos artísticos o musicales seguros bajo supervisión adulta.',
        'Educación en seguridad digital para padres y adolescentes contra delitos cibernéticos.',
      ],
      prohibitedExamples: [
        'Cualquier material de explotación infantil, comentarios sexuales hacia menores o intentos de grooming en el buzón.',
        'Grabar a menores realizando acrobacias peligrosas para conseguir visitas o regalos.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Discurso de Odio y Discriminación',
      subtitle: 'Respeto a la diversidad de etnia, religión, raza, género y origen.',
      summary:
        'No toleramos discursos de odio que degraden la dignidad humana, estereotipen de forma dañina o inciten a la violencia contra personas o grupos por atributos protegidos.',
      details: [
        'Los atributos protegidos incluyen etnia, raza, religión, creencias, nacionalidad, género, discapacidad física o mental, edad y condiciones médicas.',
        'Se prohíben insultos, deshumanización, negación de tragedias humanitarias o símbolos de grupos extremistas.',
      ],
      allowedExamples: [
        'Debate histórico, diálogo intercultural o educación equilibrada y pacífica sobre derechos humanos.',
        'Obras artísticas o periodismo que documenten la lucha contra la discriminación sin promover odio.',
      ],
      prohibitedExamples: [
        'Referirse a grupos étnicos o religiosos con términos degradantes o asociarlos con peligros sociales.',
        'Incitar a la exclusión, expulsión o violencia contra personas con discapacidad o minorías.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Estafas, Spam y Actividades Ilegales',
      subtitle: 'Protección contra fraudes financieros, phishing y manipulación del sistema.',
      summary:
        'JivLaw prohíbe estafas financieras, enlaces de phishing, apuestas ilegales, comercio de artículos prohibidos, spam automatizado y manipulación de métricas.',
      details: [
        'Las transacciones en Jivlo Market, la cartera de Monedas y los regalos deben hacerse de forma honesta mediante las funciones oficiales.',
        'Está prohibido usar bots, scripts automáticos o cuentas múltiples para alterar vistas, me gusta, comentarios o seguidores.',
        'Está terminantemente prohibido promocionar apuestas ilegales, drogas, armas ilegales o servicios de piratería.',
      ],
      allowedExamples: [
        'Promocionar pymes, obras digitales o servicios legales en Jivlo Market con precios y descripciones veraces.',
        'Compartir tu portafolio o tienda oficial de forma razonable sin spam masivo.',
      ],
      prohibitedExamples: [
        'Enviar enlaces falsos de "Reclama Monedas JivLaw Gratis" para robar credenciales de acceso.',
        'Promocionar casinos ilegales, estafas de inversión instantánea o inundar comentarios repetidamente.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Infracción de Derechos de Autor y Suplantación de Identidad',
      subtitle: 'Respeto a las obras originales y autenticidad de cada cuenta.',
      summary:
        'Respeta la propiedad intelectual de otros creadores y nunca suplantes a otra persona, figura pública, marca o personal oficial de JivLaw.',
      details: [
        'Sube únicamente videos, audio e imágenes creados por ti o cuyos derechos poseas (incluidos sonidos oficiales y Dúo/Stitch de JivLaw).',
        'Ninguna cuenta puede usar nombres, fotos o biografías engañosas haciéndose pasar por cuentas oficiales o representantes de JivLaw.',
        'Las cuentas de parodia o fans deben indicarlo claramente en su biografía para no confundir al público.',
      ],
      allowedExamples: [
        'Usar Dúo, Stitch o música oficial de JivLaw dando crédito al creador original.',
        'Cuentas de seguidores que indiquen claramente "Cuenta de Fans" en su perfil.',
      ],
      prohibitedExamples: [
        'Descargar el video de otro creador y resubirlo como propio eliminando su atribución.',
        'Usar el nombre "Admin Oficial JivLaw" para solicitar códigos OTP o contraseñas.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Reglas de Transmisión en Vivo e Interacción',
      subtitle: 'Normas seguras al interactuar en directo mediante Live, Comentarios y Buzón.',
      summary:
        'Las transmisiones en vivo (Live), los comentarios y el buzón de mensajes deben ser espacios amables, seguros y libres de explotación.',
      details: [
        'El anfitrión del Live es responsable de moderar su sala, incluido silenciar o expulsar a espectadores que acosen o envíen spam.',
        'Está prohibido transmitir en vivo mientras conduces o realizas actividades peligrosas.',
        'No se permite prometer premios falsos ni presionar emocionalmente para exigir Monedas o Regalos.',
      ],
      allowedExamples: [
        'Sesiones de preguntas y respuestas, conciertos acústicos, charlas comunitarias o demostraciones de cocina en vivo.',
        'Anfitriones que usan controles de moderación para mantener un chat agradable.',
      ],
      prohibitedExamples: [
        'Realizar un directo engañoso tipo "Envía regalos para participar en un sorteo falso".',
        'Enviar spam repetido o acoso al buzón de quienes rechazan interactuar.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Cómo Reportar Videos, Comentarios y Cuentas',
      subtitle: 'Pasos rápidos para ayudar a mantener la comunidad JivLaw segura.',
      summary:
        'Cualquier usuario puede reportar contenido o conductas infractoras de forma confidencial desde la aplicación. La identidad del denunciante nunca se revela.',
      details: [
        'Reportar un Video: En el Feed o reproductor, toca Compartir / Más opciones, selecciona el icono Reportar (Bandera), elige el motivo y envía.',
        'Reportar un Comentario: Abre los comentarios del video y selecciona Reportar en el comentario infractor para enviarlo a revisión.',
        'Reportar o Bloquear una Cuenta: Visita el perfil del usuario y toca el icono Reportar (Bandera) para denunciar o Bloquear para detener toda interacción.',
      ],
      allowedExamples: [
        'Reportar videos de phishing o comentarios de odio eligiendo la categoría correspondiente.',
        'Usar Bloquear en Perfil o Configuración para detener al instante mensajes de cuentas molestas.',
      ],
      prohibitedExamples: [
        'Abusar del sistema de reportes con denuncias falsas masivas para perjudicar a creadores rivales.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistema de Moderación, Revisión y Apelaciones',
      subtitle: 'Aplicación transparente mediante seguridad por capas y revisión humana.',
      summary:
        'JivLaw utiliza una arquitectura de seguridad de tres capas que combina detección automática temprana, moderadores humanos para evaluar el contexto y auditoría de cumplimiento.',
      details: [
        'Los sistemas automáticos señalan posible spam o contenido riesgoso, pero toda sanción permanente pasa por verificación de políticas y revisión humana registrada en auditoría.',
        'Cada reporte se evalúa objetivamente según evidencia, contexto educativo o periodístico e historial de la cuenta.',
        'Derecho de Apelación: Si se retiró tu contenido o se limitó tu cuenta por error, puedes solicitar una revisión desde el Centro de Ayuda explicando el contexto.',
      ],
      allowedExamples: [
        'Presentar una apelación respetuosa explicando que el video es contenido educativo o informativo.',
      ],
      prohibitedExamples: [
        'Crear cuentas nuevas repetidamente para evadir una revisión o sanción activa.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Advertencias, Restricción de Funciones, Suspensión y Eliminación',
      subtitle: 'Sanciones justas, proporcionales, medibles y coherentes.',
      summary:
        'Cada infracción se atiende según su gravedad y el historial de la cuenta, desde advertencias educativas hasta la eliminación permanente.',
      details: [
        'Nivel 1 — Advertencia Oficial y Retiro de Contenido: Se aplica en infracciones leves iniciales; el contenido se oculta o elimina con una notificación explicativa.',
        'Nivel 2 — Restricción Temporal de Funciones: Límite temporal para subir videos, transmitir en vivo, comentar o chatear (por ejemplo, de 24 horas a 7 días).',
        'Nivel 3 — Suspensión Temporal de Cuenta: La cuenta se desactiva temporalmente ante reincidencias tras advertencias previas.',
        'Nivel 4 — Eliminación Permanente de Cuenta: Aplicada de inmediato en infracciones muy graves (explotación infantil, amenazas reales, fraude organizado) o reincidencia grave.',
      ],
      allowedExamples: [
        'Un usuario que recibe una advertencia inicial corrige su próximo contenido y sigue creando con normalidad.',
      ],
      prohibitedExamples: [
        'Ignorar múltiples advertencias oficiales y repetir publicaciones de spam, odio o fraude.',
      ],
    },
  ],
};
