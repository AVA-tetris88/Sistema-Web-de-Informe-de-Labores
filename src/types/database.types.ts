export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      "actividades_academico-administrativas": {
        Row: {
          id: number
          nombre_actividad: string
          nombre_profesor: string
          resumen: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          nombre_actividad: string
          nombre_profesor: string
          resumen: string
        }
        Update: {
          id?: number
          nombre_actividad?: string
          nombre_profesor?: string
          resumen?: string
        }
        Relationships: [
          {
            foreignKeyName: "actividades_academico-administrativas_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      actividades_de_capacitacion: {
        Row: {
          duracion: string
          fin: string
          id: number
          inicio: string
          lugar: string
          nombre_capacitacion: string
          nombre_profesor: string
          organizador: string
        }
        ComputedFields: never
        Insert: {
          duracion: string
          fin: string
          id?: number
          inicio: string
          lugar: string
          nombre_capacitacion: string
          nombre_profesor: string
          organizador: string
        }
        Update: {
          duracion?: string
          fin?: string
          id?: number
          inicio?: string
          lugar?: string
          nombre_capacitacion?: string
          nombre_profesor?: string
          organizador?: string
        }
        Relationships: [
          {
            foreignKeyName: "actividades_de_capacitacion_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      actividades_de_extension: {
        Row: {
          fecha: string
          id: number
          lugar: string
          nombre_actividad: string
          nombre_profesor: string
          organizadores: string
          otra_informacion: string | null
          tipo_actividad: string
          tipo_participacion: string
          titulo_participacion: string
        }
        ComputedFields: never
        Insert: {
          fecha: string
          id?: number
          lugar: string
          nombre_actividad: string
          nombre_profesor: string
          organizadores: string
          otra_informacion?: string | null
          tipo_actividad: string
          tipo_participacion: string
          titulo_participacion: string
        }
        Update: {
          fecha?: string
          id?: number
          lugar?: string
          nombre_actividad?: string
          nombre_profesor?: string
          organizadores?: string
          otra_informacion?: string | null
          tipo_actividad?: string
          tipo_participacion?: string
          titulo_participacion?: string
        }
        Relationships: [
          {
            foreignKeyName: "actividades_de_extension_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      actividades_de_internacionalizacion: {
        Row: {
          descripcion: string
          fin: string
          id: number
          inicio: string
          institucion_contraparte: string
          lugar: string
          nombre_profesor: string
          otros_participantes: NonNullable<Json>
          personas_contraparte: NonNullable<Json>
          tipo_actividad: string
        }
        ComputedFields: never
        Insert: {
          descripcion: string
          fin: string
          id?: number
          inicio: string
          institucion_contraparte: string
          lugar: string
          nombre_profesor: string
          otros_participantes: NonNullable<Json>
          personas_contraparte: NonNullable<Json>
          tipo_actividad: string
        }
        Update: {
          descripcion?: string
          fin?: string
          id?: number
          inicio?: string
          institucion_contraparte?: string
          lugar?: string
          nombre_profesor?: string
          otros_participantes?: NonNullable<Json>
          personas_contraparte?: NonNullable<Json>
          tipo_actividad?: string
        }
        Relationships: [
          {
            foreignKeyName: "actividades_de_internacionalizacion_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      actividades_de_investigacion: {
        Row: {
          codigo_VIE: string
          documentacion: string | null
          fin: string
          id: number
          inicio: string
          modalidad: string
          nombre_actividad: string
          nombre_profesor: string
          otra_informacion: string | null
          participacion_estudiantil: Json | null
          resultados: string | null
          tiempo: string
        }
        ComputedFields: never
        Insert: {
          codigo_VIE: string
          documentacion?: string | null
          fin: string
          id?: number
          inicio: string
          modalidad: string
          nombre_actividad: string
          nombre_profesor: string
          otra_informacion?: string | null
          participacion_estudiantil?: Json | null
          resultados?: string | null
          tiempo: string
        }
        Update: {
          codigo_VIE?: string
          documentacion?: string | null
          fin?: string
          id?: number
          inicio?: string
          modalidad?: string
          nombre_actividad?: string
          nombre_profesor?: string
          otra_informacion?: string | null
          participacion_estudiantil?: Json | null
          resultados?: string | null
          tiempo?: string
        }
        Relationships: [
          {
            foreignKeyName: "actividades_de_investigacion_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      actividades_de_vinculacion: {
        Row: {
          codigo_FUNDATEC: string
          estimacion_cuantitativa: string
          id: number
          nombre_actividad: string
          nombre_profesor: string
          presupuesto_anual: number
          responsabilidad: string
          tipo_actividad: string
          zona_de_influencia: string
        }
        ComputedFields: never
        Insert: {
          codigo_FUNDATEC: string
          estimacion_cuantitativa: string
          id?: number
          nombre_actividad: string
          nombre_profesor: string
          presupuesto_anual: number
          responsabilidad: string
          tipo_actividad: string
          zona_de_influencia: string
        }
        Update: {
          codigo_FUNDATEC?: string
          estimacion_cuantitativa?: string
          id?: number
          nombre_actividad?: string
          nombre_profesor?: string
          presupuesto_anual?: number
          responsabilidad?: string
          tipo_actividad?: string
          zona_de_influencia?: string
        }
        Relationships: [
          {
            foreignKeyName: "actividades_de_vinculacion_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      configuracion_formularios: {
        Row: {
          columna: string
          configuracion: NonNullable<Json>
          etiqueta: string | null
          id: number
          obligatorio: boolean | null
          orden: number | null
          permite_otro: boolean | null
          tabla: string
          tipo_campo: string | null
          visible: boolean | null
        }
        ComputedFields: never
        Insert: {
          columna: string
          configuracion?: NonNullable<Json>
          etiqueta?: string | null
          id?: never
          obligatorio?: boolean | null
          orden?: number | null
          permite_otro?: boolean | null
          tabla: string
          tipo_campo?: string | null
          visible?: boolean | null
        }
        Update: {
          columna?: string
          configuracion?: NonNullable<Json>
          etiqueta?: string | null
          id?: never
          obligatorio?: boolean | null
          orden?: number | null
          permite_otro?: boolean | null
          tabla?: string
          tipo_campo?: string | null
          visible?: boolean | null
        }
        Relationships: []
      }
      cursos: {
        Row: {
          codigo: string
          id: number
          nombre: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          id?: number
          nombre: string
        }
        Update: {
          codigo?: string
          id?: number
          nombre?: string
        }
        Relationships: []
      }
      docencia_actividades_especiales: {
        Row: {
          codigo: string
          descripcion: string
          fecha: string
          id: number
          lugar: string
          nombre_curso: string
          nombre_profesor: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          descripcion: string
          fecha: string
          id?: number
          lugar: string
          nombre_curso: string
          nombre_profesor: string
        }
        Update: {
          codigo?: string
          descripcion?: string
          fecha?: string
          id?: number
          lugar?: string
          nombre_curso?: string
          nombre_profesor?: string
        }
        Relationships: [
          {
            foreignKeyName: "docencia_actividades_especiales_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      docencia_cursos: {
        Row: {
          codigo: string
          grupo: string
          id: number
          IN: number
          modalidad: string
          nombre_curso: string
          nombre_profesor: string
          nota_inferior: number
          nota_promedio: number
          nota_superior: number
          numero_final: number
          numero_inicial: number
          porcentaje_aprobados: number
          RJ: number
        }
        ComputedFields: never
        Insert: {
          codigo: string
          grupo: string
          id?: number
          IN?: number
          modalidad: string
          nombre_curso: string
          nombre_profesor: string
          nota_inferior: number
          nota_promedio: number
          nota_superior: number
          numero_final: number
          numero_inicial: number
          porcentaje_aprobados: number
          RJ?: number
        }
        Update: {
          codigo?: string
          grupo?: string
          id?: number
          IN?: number
          modalidad?: string
          nombre_curso?: string
          nombre_profesor?: string
          nota_inferior?: number
          nota_promedio?: number
          nota_superior?: number
          numero_final?: number
          numero_inicial?: number
          porcentaje_aprobados?: number
          RJ?: number
        }
        Relationships: [
          {
            foreignKeyName: "docencia_cursos_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      docencia_giras: {
        Row: {
          actividades_realizadas: string
          codigo: string
          id: number
          nombre_curso: string
          nombre_profesor: string
          objetivos: string
        }
        ComputedFields: never
        Insert: {
          actividades_realizadas: string
          codigo: string
          id?: number
          nombre_curso: string
          nombre_profesor: string
          objetivos: string
        }
        Update: {
          actividades_realizadas?: string
          codigo?: string
          id?: number
          nombre_curso?: string
          nombre_profesor?: string
          objetivos?: string
        }
        Relationships: [
          {
            foreignKeyName: "docencia_giras_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      docencia_recursos_tecnologicos: {
        Row: {
          codigo: string | null
          id: number
          nombre_curso: string | null
          nombre_profesor: string | null
          observaciones: string
          recursos: Json | null
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          id?: number
          nombre_curso?: string | null
          nombre_profesor?: string | null
          observaciones: string
          recursos?: Json | null
        }
        Update: {
          codigo?: string | null
          id?: number
          nombre_curso?: string | null
          nombre_profesor?: string | null
          observaciones?: string
          recursos?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "docencia_recursos_tecnologicos_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      docencia_TFG: {
        Row: {
          estado_avance: string
          fecha_inicio: string
          id: number
          modalidad: string
          nombre_estudiante: string
          nombre_profesor: string
          titulo_TFG: string
        }
        ComputedFields: never
        Insert: {
          estado_avance: string
          fecha_inicio: string
          id?: number
          modalidad: string
          nombre_estudiante: string
          nombre_profesor: string
          titulo_TFG: string
        }
        Update: {
          estado_avance?: string
          fecha_inicio?: string
          id?: number
          modalidad?: string
          nombre_estudiante?: string
          nombre_profesor?: string
          titulo_TFG?: string
        }
        Relationships: [
          {
            foreignKeyName: "docencia_TFG_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      extension_tipo_actividad: {
        Row: {
          id: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          tipo?: string
        }
        Update: {
          id?: number
          tipo?: string
        }
        Relationships: []
      }
      extension_tipo_participacion: {
        Row: {
          id: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          tipo: string
        }
        Update: {
          id?: number
          tipo?: string
        }
        Relationships: []
      }
      extension_titulo_participacion: {
        Row: {
          id: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          titulo?: string
        }
        Update: {
          id?: number
          titulo?: string
        }
        Relationships: []
      }
      investigacion_modalidad: {
        Row: {
          id: number
          modalidad: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          modalidad?: string
        }
        Update: {
          id?: number
          modalidad?: string
        }
        Relationships: []
      }
      labores_especiales: {
        Row: {
          documentacion: string
          fin: string
          id: number
          informacion: string
          inicio: string
          nombre_actividad: string
          nombre_profesor: string
          participacion_estudiantil: NonNullable<Json>
          resultados: string
        }
        ComputedFields: never
        Insert: {
          documentacion: string
          fin: string
          id?: number
          informacion: string
          inicio: string
          nombre_actividad: string
          nombre_profesor: string
          participacion_estudiantil: NonNullable<Json>
          resultados: string
        }
        Update: {
          documentacion?: string
          fin?: string
          id?: number
          informacion?: string
          inicio?: string
          nombre_actividad?: string
          nombre_profesor?: string
          participacion_estudiantil?: NonNullable<Json>
          resultados?: string
        }
        Relationships: [
          {
            foreignKeyName: "labores_especiales_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      perfiles: {
        Row: {
          correo: string
          id: string
          id_usuario: string | null
          nombre: string
          rol: string | null
        }
        ComputedFields: never
        Insert: {
          correo: string
          id?: string
          id_usuario?: string | null
          nombre: string
          rol?: string | null
        }
        Update: {
          correo?: string
          id?: string
          id_usuario?: string | null
          nombre?: string
          rol?: string | null
        }
        Relationships: []
      }
      premios_o_reconocimientos: {
        Row: {
          entidad: string
          fecha: string
          id: number
          lugar: string
          nombre_premio: string
          nombre_profesor: string
        }
        ComputedFields: never
        Insert: {
          entidad: string
          fecha: string
          id?: number
          lugar: string
          nombre_premio: string
          nombre_profesor: string
        }
        Update: {
          entidad?: string
          fecha?: string
          id?: number
          lugar?: string
          nombre_premio?: string
          nombre_profesor?: string
        }
        Relationships: [
          {
            foreignKeyName: "premios_o_reconocimientos_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      publicaciones_tipo_publicacion: {
        Row: {
          id: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          tipo: string
        }
        Update: {
          id?: number
          tipo?: string
        }
        Relationships: []
      }
      publicaciones_y_otras_obras: {
        Row: {
          cita: string
          descripcion: string | null
          id: number
          nombre_profesor: string
          tipo_publicacion: string
        }
        ComputedFields: never
        Insert: {
          cita: string
          descripcion?: string | null
          id?: number
          nombre_profesor: string
          tipo_publicacion: string
        }
        Update: {
          cita?: string
          descripcion?: string | null
          id?: number
          nombre_profesor?: string
          tipo_publicacion?: string
        }
        Relationships: [
          {
            foreignKeyName: "publicaciones_y_otras_obras_nombre_profesor_fkey"
            columns: ["nombre_profesor"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["nombre"]
          },
        ]
      }
      TFG_modalidad: {
        Row: {
          id: number
          modalidad: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          modalidad: string
        }
        Update: {
          id?: number
          modalidad?: string
        }
        Relationships: []
      }
      vinculacion_tipo_actividad: {
        Row: {
          id: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          tipo?: string
        }
        Update: {
          id?: number
          tipo?: string
        }
        Relationships: []
      }
      vinculacion_zona_influencia: {
        Row: {
          id: number
          zona: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          zona: string
        }
        Update: {
          id?: number
          zona?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      actualizar_actividad: {
        Args: { _datos: Json; _id: number; _tabla: string }
        Returns: Json
      }
      consultar_actividades: {
        Args: { _nombre_profesor?: string; _tabla: string }
        Returns: Json
      }
      eliminar_actividad: {
        Args: { _id: number; _tabla: string }
        Returns: boolean
      }
      es_tabla_actividad: { Args: { _tabla: string }; Returns: boolean }
      insertar_actividad: {
        Args: { _datos: Json; _tabla: string }
        Returns: Json
      }
      insertar_actividad_extension: {
        Args: {
          _fecha: string
          _lugar: string
          _nombre_actividad: string
          _nombre_profesor: string
          _organizadores: string
          _otra_informacion: string
          _tipo_actividad: string
          _tipo_participacion: string
          _titulo_participacion: string
        }
        Returns: {
          fecha: string
          id: number
          lugar: string
          nombre_actividad: string
          nombre_profesor: string
          organizadores: string
          otra_informacion: string | null
          tipo_actividad: string
          tipo_participacion: string
          titulo_participacion: string
        }
        SetofOptions: {
          from: "*"
          to: "actividades_de_extension"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_actividad_investigacion: {
        Args: {
          _codigo_vie: string
          _documentacion: string
          _fin: string
          _inicio: string
          _modalidad: string
          _nombre_actividad: string
          _nombre_profesor: string
          _otra_informacion: string
          _participacion_estudiantil: Json
          _resultados: string
          _tiempo: string
        }
        Returns: {
          codigo_VIE: string
          documentacion: string | null
          fin: string
          id: number
          inicio: string
          modalidad: string
          nombre_actividad: string
          nombre_profesor: string
          otra_informacion: string | null
          participacion_estudiantil: Json | null
          resultados: string | null
          tiempo: string
        }
        SetofOptions: {
          from: "*"
          to: "actividades_de_investigacion"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_actividad_vinculacion: {
        Args: {
          _codigo_fundatec: string
          _estimacion_cuantitativa: string
          _nombre_actividad: string
          _nombre_profesor: string
          _presupuesto_anual: number
          _responsabilidad: string
          _tipo_actividad: string
          _zona_de_influencia: string
        }
        Returns: {
          codigo_FUNDATEC: string
          estimacion_cuantitativa: string
          id: number
          nombre_actividad: string
          nombre_profesor: string
          presupuesto_anual: number
          responsabilidad: string
          tipo_actividad: string
          zona_de_influencia: string
        }
        SetofOptions: {
          from: "*"
          to: "actividades_de_vinculacion"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      "insertar_actividades_academico-administrativas": {
        Args: {
          _nombre_actividad: string
          _nombre_profesor: string
          _resumen: string
        }
        Returns: {
          id: number
          nombre_actividad: string
          nombre_profesor: string
          resumen: string
        }
        SetofOptions: {
          from: "*"
          to: "actividades_academico-administrativas"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_actividades_de_capacitacion: {
        Args: {
          _duracion: string
          _fin: string
          _inicio: string
          _lugar: string
          _nombre_capacitacion: string
          _nombre_profesor: string
          _organizador: string
        }
        Returns: {
          duracion: string
          fin: string
          id: number
          inicio: string
          lugar: string
          nombre_capacitacion: string
          nombre_profesor: string
          organizador: string
        }
        SetofOptions: {
          from: "*"
          to: "actividades_de_capacitacion"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_actividades_de_internacionalizacion: {
        Args: {
          _descripcion: string
          _fin: string
          _inicio: string
          _institucion_contraparte: string
          _lugar: string
          _nombre_profesor: string
          _otros_participantes: Json
          _personas_contraparte: Json
          _tipo_actividad: string
        }
        Returns: {
          descripcion: string
          fin: string
          id: number
          inicio: string
          institucion_contraparte: string
          lugar: string
          nombre_profesor: string
          otros_participantes: NonNullable<Json>
          personas_contraparte: NonNullable<Json>
          tipo_actividad: string
        }
        SetofOptions: {
          from: "*"
          to: "actividades_de_internacionalizacion"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_docencia_actividades_especiales: {
        Args: {
          _codigo: string
          _descripcion: string
          _fecha: string
          _lugar: string
          _nombre_curso: string
          _nombre_profesor: string
        }
        Returns: {
          codigo: string
          descripcion: string
          fecha: string
          id: number
          lugar: string
          nombre_curso: string
          nombre_profesor: string
        }
        SetofOptions: {
          from: "*"
          to: "docencia_actividades_especiales"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_docencia_cursos: {
        Args: {
          _codigo: string
          _grupo: string
          _in: number
          _modalidad: string
          _nombre_curso: string
          _nombre_profesor: string
          _nota_inferior: number
          _nota_promedio: number
          _nota_superior: number
          _numero_final: number
          _numero_inicial: number
          _porcentaje_aprobados: number
          _rj: number
        }
        Returns: {
          codigo: string
          grupo: string
          id: number
          IN: number
          modalidad: string
          nombre_curso: string
          nombre_profesor: string
          nota_inferior: number
          nota_promedio: number
          nota_superior: number
          numero_final: number
          numero_inicial: number
          porcentaje_aprobados: number
          RJ: number
        }
        SetofOptions: {
          from: "*"
          to: "docencia_cursos"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_docencia_giras: {
        Args: {
          _actividades_realizadas: string
          _codigo: string
          _nombre_curso: string
          _nombre_profesor: string
          _objetivos: string
        }
        Returns: {
          actividades_realizadas: string
          codigo: string
          id: number
          nombre_curso: string
          nombre_profesor: string
          objetivos: string
        }
        SetofOptions: {
          from: "*"
          to: "docencia_giras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_docencia_recursos_tecnologicos: {
        Args: {
          _codigo: string
          _nombre_curso: string
          _nombre_profesor: string
          _observaciones: string
          _recursos: Json
        }
        Returns: {
          codigo: string | null
          id: number
          nombre_curso: string | null
          nombre_profesor: string | null
          observaciones: string
          recursos: Json | null
        }
        SetofOptions: {
          from: "*"
          to: "docencia_recursos_tecnologicos"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_docencia_tfg: {
        Args: {
          _estado_avance: string
          _fecha_inicio: string
          _modalidad: string
          _nombre_estudiante: string
          _nombre_profesor: string
          _titulo_tfg: string
        }
        Returns: {
          estado_avance: string
          fecha_inicio: string
          id: number
          modalidad: string
          nombre_estudiante: string
          nombre_profesor: string
          titulo_TFG: string
        }
        SetofOptions: {
          from: "*"
          to: "docencia_TFG"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_labores_especiales: {
        Args: {
          _documentacion: string
          _fin: string
          _informacion: string
          _inicio: string
          _nombre_actividad: string
          _nombre_profesor: string
          _participacion_estudiantil: Json
          _resultados: string
        }
        Returns: {
          documentacion: string
          fin: string
          id: number
          informacion: string
          inicio: string
          nombre_actividad: string
          nombre_profesor: string
          participacion_estudiantil: NonNullable<Json>
          resultados: string
        }
        SetofOptions: {
          from: "*"
          to: "labores_especiales"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_premios_o_reconocimientos: {
        Args: {
          _entidad: string
          _fecha: string
          _lugar: string
          _nombre_premio: string
          _nombre_profesor: string
        }
        Returns: {
          entidad: string
          fecha: string
          id: number
          lugar: string
          nombre_premio: string
          nombre_profesor: string
        }
        SetofOptions: {
          from: "*"
          to: "premios_o_reconocimientos"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      insertar_publicaciones: {
        Args: {
          _cita: string
          _descripcion: string
          _nombre_profesor: string
          _tipo_publicacion: string
        }
        Returns: {
          cita: string
          descripcion: string | null
          id: number
          nombre_profesor: string
          tipo_publicacion: string
        }
        SetofOptions: {
          from: "*"
          to: "publicaciones_y_otras_obras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      obtener_atributos_extension: {
        Args: { _opcion: string }
        Returns: string[]
      }
      obtener_atributos_vinculacion: {
        Args: { _opcion: string }
        Returns: string[]
      }
      obtener_configuracion_formulario: {
        Args: { _tabla: string }
        Returns: Json
      }
      obtener_cursos_docencia: {
        Args: Record<PropertyKey, never>
        Returns: {
          codigo: string
          id: number
          nombre: string
        }[]
        SetofOptions: {
          from: "*"
          to: "cursos"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      obtener_info_perfil: {
        Args: { _id_usuario: string }
        Returns: {
          correo: string
          id: string
          id_usuario: string | null
          nombre: string
          rol: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "perfiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      obtener_modalidad_docencia_tfg: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      obtener_modalidad_investigacion: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      obtener_nombre_actual: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      obtener_profesores: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      obtener_rol_actual: { Args: Record<PropertyKey, never>; Returns: string }
      obtener_tipo_publicacion: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      obtener_usuarios: {
        Args: Record<PropertyKey, never>
        Returns: {
          correo: string
          id: string
          id_usuario: string | null
          nombre: string
          rol: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "perfiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
