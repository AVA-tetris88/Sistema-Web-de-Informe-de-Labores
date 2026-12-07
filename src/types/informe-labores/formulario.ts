
import type {
  Database,
  Json
} from "../database.types";

export type NombreRPC =
  keyof Database["public"]["Functions"];

export type RPCCatalogo = Extract<
  NombreRPC,
  | "obtener_atributos_extension"
  | "obtener_atributos_vinculacion"
  | "obtener_modalidad_investigacion"
  | "obtener_tipo_publicacion"
  | "obtener_modalidad_docencia_tfg"
>;

export type TipoCampo =
  | "text"
  | "number"
  | "date"
  | "checkbox"
  | "textarea"
  | "select"
  | "profesor"
  | "curso"
  | "jsonb"
  | "lista_json"
  | "objeto_json";

export type SubcampoJSON = {
  nombre: string;
  etiqueta: string;
  tipo: "text" | "number" | "date";
  obligatorio?: boolean;
};

export type ConfiguracionCampo = {
    rpc?: RPCCatalogo;
    parametros?: {
    _opcion: string;
    };
    opciones?: string[];

    atributo?: "nombre" | "codigo";

    clave?: string;
    campos?: SubcampoJSON[];

    min?: number;
    max?: number;
    step?: number;

    valorInicial?: string | number | boolean;
    placeholder?: string;
};

export type CampoFormulario = {
    nombre: string;
    etiqueta: string;
    tipo: TipoCampo;
    tipo_dato: string;
    obligatorio: boolean;
    permite_otro: boolean;
    valor_predeterminado: string | null;
    configuracion: ConfiguracionCampo;
};

export type ConfiguracionFormulario = {
    tabla: string;
    campos: CampoFormulario[];
};

export type Curso = {
    id: number;
    nombre: string;
    codigo: string;
};

export type DatosFormulario =
    Record<string, unknown>;

export type DatosPreparados =
    Record<string, Json>;

export type Catalogos =
    Record<string, string[]>;

export const VALOR_OTRO = "__otro__";

export type ModoFormulario = "registro" | "edicion";

export type FilaActividad = {
  id: number;
} & DatosFormulario;

export type FormularioDinamicoProps =
  | {
      tabla: string;
      modo?: "registro";
      onExito?: () => void;
    }
  | {
      tabla: string;
      modo: "edicion";
      idActividad: number;
      datosIniciales: DatosFormulario;
      onExito?: () => void;
    };