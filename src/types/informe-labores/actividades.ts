
export const ACTIVIDADES = {

  extension: {
    nombre: "Extensión",
    tabla: "actividades_de_extension",
    nombreHoja: "EXTENSION",
    tituloInforme:
      "ACTIVIDADES DE EXTENSIÓN Y PROYECCIÓN UNIVERSITARIA"
  },

  investigacion: {
    nombre: "Investigación",
    tabla: "actividades_de_investigacion",
    nombreHoja: "INVESTIGACION",
    tituloInforme:
      "ACTIVIDADES DE INVESTIGACIÓN"
  },

  vinculacion: {
    nombre: "Vinculación",
    tabla: "actividades_de_vinculacion",
    nombreHoja: "VINCULACION",
    tituloInforme:
      "ACTIVIDADES DE VINCULACIÓN CON COADYUVANCIA DE FUNDATEC"
  },

  publicaciones: {
    nombre: "Publicaciones y otras obras",
    tabla: "publicaciones_y_otras_obras",
    nombreHoja: "PUBLICACIONES",
    tituloInforme:
      "PUBLICACIONES Y OTRAS OBRAS O PRODUCCIONES ACADÉMICAS"
  },

  docencia_cursos: {
    nombre: "Docencia - Cursos",
    tabla: "docencia_cursos",
    nombreHoja: "DOCENCIA_CURSOS",
    tituloInforme:
      "ACTIVIDAD DOCENTE - CURSOS"
  },

  docencia_tfg: {
    nombre: "Docencia - TFG",
    tabla: "docencia_TFG",
    nombreHoja: "DOCENCIA_TFG",
    tituloInforme:
      "ACTIVIDAD DOCENTE - TRABAJOS FINALES DE GRADUACIÓN"
  },

  docencia_actividades_especiales: {
    nombre: "Docencia - Actividades especiales",
    tabla: "docencia_actividades_especiales",
    nombreHoja: "DOCENCIA_ACT_ESPECIALES",
    tituloInforme:
      "ACTIVIDAD DOCENTE - ACTIVIDADES ESPECIALES CON EL SECTOR PRODUCTIVO"
  },

  docencia_giras: {
    nombre: "Docencia - Giras",
    tabla: "docencia_giras",
    nombreHoja: "DOCENCIA_GIRAS",
    tituloInforme:
      "ACTIVIDAD DOCENTE - GIRAS"
  },

  docencia_recursos_tecnologicos: {
    nombre: "Docencia - Recursos tecnológicos",
    tabla: "docencia_recursos_tecnologicos",
    nombreHoja: "DOCENCIA_RECURSOS_TECNOLOGICOS",
    tituloInforme:
      "ACTIVIDAD DOCENTE - RECURSOS TECNOLÓGICOS EN LA ENSEÑANZA"
  },

  academico_administrativas: {
    nombre: "Actividades académico-administrativas",
    tabla: "actividades_academico-administrativas",
    nombreHoja: "ACTIV_ACAD_ADM",
    tituloInforme:
      "ACTIVIDADES ACADÉMICO-ADMINISTRATIVAS"
  },

  capacitacion: {
    nombre: "Capacitación",
    tabla: "actividades_de_capacitacion",
    nombreHoja: "CAPACITACION",
    tituloInforme:
      "ACTIVIDADES DE CAPACITACIÓN TÉCNICA, PEDAGÓGICA Y ADMINISTRATIVA"
  },

  internacionalizacion: {
    nombre: "Internacionalización",
    tabla: "actividades_de_internacionalizacion",
    nombreHoja: "INTERNACIONALIZACION",
    tituloInforme:
      "ACTIVIDADES DE INTERNACIONALIZACIÓN"
  },

  premios_reconocimientos: {
    nombre: "Premios o reconocimientos",
    tabla: "premios_o_reconocimientos",
    nombreHoja: "PREMIOS_RECONOCIMIENTOS",
    tituloInforme:
      "PREMIOS O RECONOCIMIENTOS"
  },

  labores_especiales: {
    nombre: "Labores especiales",
    tabla: "labores_especiales",
    nombreHoja: "LABORES_ESPECIALES",
    tituloInforme:
      "LABORES ESPECIALES"
  }

} as const;

export type TipoActividad = keyof typeof ACTIVIDADES;
