
export const CNEB_COMPETENCIES = [
  "1: Construye su identidad",
  "2: Se desenvuelve de manera autónoma a través de su motricidad",
  "3: Asume una vida saludable",
  "4: Interactúa a través de sus habilidades sociomotrices",
  "5: Aprecia de manera crítica manifestaciones artístico-culturales",
  "6: Crea proyectos desde los lenguajes artísticos",
  "7: Se comunica oralmente en su lengua materna",
  "8: Lee diversos tipos de textos escritos en su lengua materna",
  "9: Escribe diversos tipos de textos en lengua materna",
  "10: Se comunica oralmente en castellano como segunda lengua",
  "11: Lee diversos tipos de textos escritos en castellano como segunda lengua",
  "12: Escribe diversos tipos de textos en castellano como segunda lengua",
  "13: Se comunica oralmente en inglés como lengua extranjera",
  "14: Lee diversos tipos de textos escritos en inglés como lengua extranjera",
  "15: Escribe diversos tipos de textos en inglés como lengua extranjera",
  "16: Convive y participa democráticamente en la búsqueda del bien común",
  "17: Construye interpretaciones históricas",
  "18: Gestiona responsablemente el espacio y el ambiente",
  "19: Gestiona responsablemente los recursos económicos",
  "20: Indaga mediante métodos científicos para construir conocimientos",
  "21: Explica el mundo físico basándose en conocimientos sobre los seres vivos",
  "22: Diseña y construye soluciones tecnológicas para resolver problemas",
  "23: Resuelve problemas de cantidad",
  "24: Resuelve problemas de regularidad, equivalencia y cambio",
  "25: Resuelve problemas de gestión de datos e incertidumbre",
  "26: Resuelve problemas de forma, movimiento y localización",
  "27: Gestiona proyectos de emprendimiento económico o social",
  "28: Se desenvuelve en entornos virtuales generados por las TIC",
  "29: Gestiona su aprendizaje de manera autónoma",
  "30: Construye su identidad como persona humana, amada por Dios",
  "31: Asume la experiencia del encuentro personal y comunitario con Dios"
];

export const CNEB_CROSS_CUTTING_APPROACHES = [
  "Enfoque de Derechos",
  "Enfoque Inclusivo o de Atención a la diversidad",
  "Enfoque Intercultural",
  "Enfoque Igualdad de Género",
  "Enfoque Ambiental",
  "Enfoque Orientación al bien común",
  "Enfoque Búsqueda de la Excelencia"
];

export const SECONDARY_CONTEXT = {
  ciclo_VI: "1ero y 2do de Secundaria. Pubertad, cambios corporales, inicio de pensamiento abstracto, necesidad de acompañamiento para adaptarse a polidocencia.",
  ciclo_VII: "3ero, 4to y 5to de Secundaria. Pensamiento crítico y metacognición, afianzamiento de identidad, toma de decisiones sobre el futuro (educativo/laboral), redescubrimiento de relaciones.",
  dimensiones_tutoria: ["Personal", "Social", "De los aprendizajes"]
};

export const PROMISORIO_RUBRIC = {
  intencionalidad: {
    max_pts: 25,
    indicators: [
      { code: "1.1", label: "Caracterización del Problema", points: 15, descriptor: "Debe incluir causas y consecuencias que justifican la implementación vinculada a competencias CNEB." },
      { code: "1.2", label: "Objetivos del Proyecto", points: 10, descriptor: "Objetivos SMART (específico, medible, alcanzable, relevante y plazo)." }
    ]
  },
  originalidad: {
    max_pts: 30,
    indicators: [
      { code: "2.1", label: "Metodología Innovadora", points: 10, descriptor: "Novedad que genera valor público e impulsa transformación." },
      { code: "2.2", label: "Procedimiento Metodológico", points: 20, descriptor: "Originalidad y pertinencia de herramientas y técnicas." }
    ]
  },
  pertinencia: {
    max_pts: 10,
    indicators: [
      { code: "3.1", label: "Intereses y Necesidades", points: 5, descriptor: "Responde a la comunidad educativa." },
      { code: "3.2", label: "Contexto Cultural", points: 5, descriptor: "Adaptación sociocultural y lingüística con equidad." }
    ]
  },
  participación: {
    max_pts: 5,
    indicators: [
      { code: "4.1", label: "Roles y Responsabilidades", points: 5, descriptor: "Involucramiento activo de actores clave." }
    ]
  },
  reflexión: {
    max_pts: 5,
    indicators: [
      { code: "5.1", label: "Mecanismos de Reflexión", points: 5, descriptor: "Espacios de toma de decisiones para mejora continua." }
    ]
  },
  sostenibilidad: {
    max_pts: 25,
    indicators: [
      { code: "6.1", label: "Estrategias de Viabilidad", points: 10, descriptor: "Permanencia de mejoras y viabilidad del proyecto." },
      { code: "6.2", label: "Bienes y Servicios", points: 15, descriptor: "Pertinencia de recursos solicitados para la continuidad." }
    ]
  }
};
