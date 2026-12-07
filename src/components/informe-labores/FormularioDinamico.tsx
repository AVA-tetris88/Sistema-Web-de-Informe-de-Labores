
import { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";

import { supabase } from "../../lib/supabaseClient";

import CampoDinamico from "./CampoDinamico";

import { VALOR_OTRO } from "../../types/informe-labores/formulario";
import type { Json } from "../../types/database.types";

import type { CampoFormulario, ConfiguracionFormulario, DatosFormulario, DatosPreparados, Catalogos, Curso, FormularioDinamicoProps } from "../../types/informe-labores/formulario";


// --------------------------------------------------
// Preparar los datos para PostgreSQL.
// --------------------------------------------------

function convertirAJson(valor: unknown): Json {

  if (valor === null) {
    return null;
  }

  if (
    typeof valor === "string" ||
    typeof valor === "boolean"
  ) {
    return valor;
  }

  if (typeof valor === "number") {

    if (!Number.isFinite(valor)) {
      throw new Error(
        "El valor numérico no es válido."
      );
    }

    return valor;
  }

  if (Array.isArray(valor)) {

    return valor.map(elemento =>
      convertirAJson(elemento)
    );

  }

  if (
    typeof valor === "object" &&
    (
      Object.getPrototypeOf(valor) === Object.prototype ||
      Object.getPrototypeOf(valor) === null
    )
  ) {

    const objeto: Record<string, Json> = {};

    for (const [clave, contenido] of Object.entries(valor)) {

      if (contenido !== undefined) {
        objeto[clave] = convertirAJson(contenido);
      }

    }

    return objeto;
  }

  throw new Error(
    "Se encontró un valor incompatible con JSON."
  );
}


function prepararDatos(
  campos: CampoFormulario[],
  data: DatosFormulario
): DatosPreparados {

    const resultado: DatosPreparados = {};

  for (const campo of campos) {

    let valor = data[campo.nombre];

    // Sustituir la opción "otro".
    if (
      campo.permite_otro &&
      valor === VALOR_OTRO
    ) {
      valor = data[`${campo.nombre}_otro`];

      if (
        typeof valor !== "string" ||
        valor.trim() === ""
      ) {
        throw new Error(
          `Debe especificar otra opción para ${campo.etiqueta}.`
        );
      }
    }

    // Eliminar espacios innecesarios.
    if (typeof valor === "string") {
      valor = valor.trim();
    }

    // Gestionar campos vacíos.
    if (
      valor === "" ||
      valor === undefined ||
      valor === null
    ) {

      if (campo.obligatorio) {
        throw new Error(
          `El campo ${campo.etiqueta} es obligatorio.`
        );
      }

      // Permitir que PostgreSQL aplique su DEFAULT.
      if (campo.valor_predeterminado !== null) {
        continue;
      }

      resultado[campo.nombre] = null;
      continue;
    }

    // Convertir campos numéricos.
    if (campo.tipo === "number") {

      const numero = Number(valor);

      if (!Number.isFinite(numero)) {
        throw new Error(
          `El campo ${campo.etiqueta} no es válido.`
        );
      }

      if (
        ["int2", "int4", "int8"].includes(campo.tipo_dato)
        && !Number.isSafeInteger(numero)
      ) {
        throw new Error(
          `${campo.etiqueta} debe ser un número entero válido.`
        );
      }

      const { min, max } = campo.configuracion;

      if (min !== undefined && numero < min) {
        throw new Error(
          `${campo.etiqueta} debe ser mayor o igual a ${min}.`
        );
      }

      if (max !== undefined && numero > max) {
        throw new Error(
          `${campo.etiqueta} debe ser menor o igual a ${max}.`
        );
      }

      valor = numero;
    }

    // Convertir listas separadas por comas.
    if (campo.tipo === "lista_json") {

      const lista = String(valor)
        .split(",")
        .map(elemento => elemento.trim())
        .filter(Boolean);

      if (campo.obligatorio && lista.length === 0) {
        throw new Error(
          `${campo.etiqueta} requiere al menos un elemento.`
        );
      }

      const clave =
        campo.configuracion.clave ?? campo.nombre;

      valor = {
        [clave]: lista
      };
    }

    // Procesar objetos JSONB con subcampos.
    if (campo.tipo === "objeto_json") {

      const objeto: Record<string, unknown> = {};

      const valores =
        valor as Record<string, unknown>;

      for (
        const subcampo of campo.configuracion.campos ?? []
      ) {

        let valorSubcampo = valores[subcampo.nombre];

        if (typeof valorSubcampo === "string") {
          valorSubcampo = valorSubcampo.trim();
        }

        if (
          subcampo.obligatorio &&
          (
            valorSubcampo === "" ||
            valorSubcampo === undefined ||
            valorSubcampo === null
          )
        ) {
          throw new Error(
            `${subcampo.etiqueta} es obligatorio.`
          );
        }

        if (
          subcampo.tipo === "number" &&
          valorSubcampo !== "" &&
          valorSubcampo !== undefined &&
          valorSubcampo !== null
        ) {

          const numero = Number(valorSubcampo);

          if (!Number.isFinite(numero)) {
            throw new Error(
              `${subcampo.etiqueta} no es válido.`
            );
          }

          valorSubcampo = numero;
        }

        objeto[subcampo.nombre] =
          valorSubcampo ?? null;
      }

      valor = objeto;
    }

    // Convertir texto JSON a un objeto.
    if (
      campo.tipo === "jsonb" &&
      typeof valor === "string"
    ) {

      try {
        valor = JSON.parse(valor);
      } catch {
        throw new Error(
          `${campo.etiqueta} contiene un JSON inválido.`
        );
      }

    }

    resultado[campo.nombre] = convertirAJson(valor);
  }

  // Validación de fechas de inicio y finalización.
  const tieneFechas =
    campos.some(
      campo =>
        campo.nombre === "inicio" &&
        campo.tipo === "date"
    ) &&
    campos.some(
      campo =>
        campo.nombre === "fin" &&
        campo.tipo === "date"
    );

  if (
    tieneFechas &&
    typeof resultado.inicio === "string" &&
    typeof resultado.fin === "string" &&
    resultado.fin < resultado.inicio
  ) {
    throw new Error(
      "La fecha de finalización no puede ser anterior a la fecha de inicio."
    );
  }

  return resultado;
}

// --------------------------------------------------
// Generar los valores iniciales del formulario.
// --------------------------------------------------

function obtenerValoresIniciales(
  campos: CampoFormulario[]
): DatosFormulario {

  const valores: DatosFormulario = {};

  for (const campo of campos) {

    if (
      campo.configuracion.valorInicial !== undefined
    ) {

      valores[campo.nombre] =
        campo.configuracion.valorInicial;

    } else if (campo.tipo === "checkbox") {

      valores[campo.nombre] = false;

    } else if (campo.tipo === "objeto_json") {

      valores[campo.nombre] = Object.fromEntries(
        (campo.configuracion.campos ?? []).map(
          subcampo => [subcampo.nombre, ""]
        )
      );

    } else {

      valores[campo.nombre] = "";

    }

    if (campo.permite_otro) {
      valores[`${campo.nombre}_otro`] = "";
    }
  }

  return valores;
}


function prepararDatosIniciales(
  campos: CampoFormulario[],
  datos: DatosFormulario,
  catalogos: Catalogos
): DatosFormulario {

  const resultado = obtenerValoresIniciales(campos);

  for (const campo of campos) {

    const valor = datos[campo.nombre];
    const configuracion = campo.configuracion;

    // Campos sin contenido.
    if (valor === null || valor === undefined) {

      resultado[campo.nombre] =
        campo.tipo === "checkbox"
          ? false
          : campo.tipo === "objeto_json"
            ? Object.fromEntries(
                (configuracion.campos ?? []).map(
                  (subcampo) => [subcampo.nombre, ""]
                )
              )
            : "";

      continue;
    }

    switch (campo.tipo) {

      // SELECTS
      case "select": {

        const opciones = catalogos[campo.nombre] ?? [];
        const valorTexto = String(valor);

        if (opciones.includes(valorTexto)) {

          resultado[campo.nombre] = valorTexto;

        } else if (campo.permite_otro) {

          resultado[campo.nombre] = VALOR_OTRO;

          resultado[`${campo.nombre}_otro`] =
            valorTexto;

        } else {

          resultado[campo.nombre] = valorTexto;

        }

        break;
      }

      // LISTAS JSONB
      case "lista_json": {

        const clave =
          configuracion.clave ?? campo.nombre;

        const objeto =
          typeof valor === "object" &&
          !Array.isArray(valor)
            ? valor as Record<string, unknown>
            : null;

        const lista = Array.isArray(valor)
          ? valor
          : objeto?.[clave];

        resultado[campo.nombre] =
          Array.isArray(lista)
            ? lista.map(String).join(", ")
            : "";

        break;
      }

      // OBJETOS JSONB
      case "objeto_json": {

        const objeto: Record<string, unknown> = {};

        const valores =
          typeof valor === "object" &&
          !Array.isArray(valor)
            ? valor as Record<string, unknown>
            : {};

        for (
          const subcampo of configuracion.campos ?? []
        ) {

          objeto[subcampo.nombre] =
            valores[subcampo.nombre] ?? "";

        }

        resultado[campo.nombre] = objeto;

        break;
      }

      // JSONB GENERAL
      case "jsonb": {

        resultado[campo.nombre] =
          JSON.stringify(valor, null, 2);

        break;
      }

      // CHECKBOX
      case "checkbox": {

        resultado[campo.nombre] = valor === true;

        break;
      }

      // CAMPOS NUMÉRICOS
      case "number": {

        resultado[campo.nombre] = String(valor);

        break;
      }

      // FECHAS
      case "date": {

        resultado[campo.nombre] =
          String(valor).slice(0, 10);

        break;
      }

      // TEXTO, TEXTAREA, PROFESOR Y CURSO
      default: {

        resultado[campo.nombre] = String(valor);

        break;
      }

    }

  }

  return resultado;

}

// --------------------------------------------------
// Componente principal.
// --------------------------------------------------

export default function FormularioDinamico(
  props: FormularioDinamicoProps
) {

  const { tabla, onExito } = props;

  const modo = props.modo ?? "registro";

  const esEdicion = props.modo === "edicion";

  const datosIniciales =
    props.modo === "edicion"
      ? props.datosIniciales
      : undefined;

  const [configuracion, setConfiguracion] =
    useState<ConfiguracionFormulario | null>(null);

  const [catalogos, setCatalogos] =
    useState<Catalogos>({});

  const [cursos, setCursos] =
    useState<Curso[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [errorCarga, setErrorCarga] =
    useState("");

  const [mensajeError, setMensajeError] =
    useState("");

  const [mensajeExito, setMensajeExito] =
    useState("");

  // Inicializar React Hook Form.
  const methods = useForm<DatosFormulario>({
    defaultValues: {},
    shouldUnregister: true
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting }
  } = methods;

  // ------------------------------------------------
  // Cargar configuración y catálogos.
  // ------------------------------------------------

  useEffect(() => {

    let vigente = true;

    const cargarFormulario = async () => {

      setCargando(true);
      setConfiguracion(null);
      setCatalogos({});
      setCursos([]);
      setErrorCarga("");
      setMensajeError("");
      setMensajeExito("");

      try {

        // Obtener configuración desde PostgreSQL.
        const { data, error } = await supabase.rpc(
          "obtener_configuracion_formulario",
          {
            _tabla: tabla
          }
        );

        if (error) {
          throw error;
        }

        const esquema =
          data as ConfiguracionFormulario;

        if (
          !esquema ||
          !Array.isArray(esquema.campos) ||
          esquema.campos.length === 0
        ) {
          throw new Error(
            "No se encontraron campos para esta actividad."
          );
        }

        // Cargar los catálogos de los selects.
        const camposSelect = esquema.campos.filter(
          campo => campo.tipo === "select"
        );



const entradasCatalogos = await Promise.all(

  camposSelect.map(
    async (campo): Promise<[string, string[]]> => {

      const config = campo.configuracion;

      // Opciones estáticas.
      if (Array.isArray(config.opciones)) {

        return [
          campo.nombre,
          [...new Set(config.opciones)]
        ];

      }

      // Opciones obtenidas mediante RPC.
      if (config.rpc) {

        // Determinar si la RPC requiere parámetros.
        const requiereParametros =
          config.rpc === "obtener_atributos_extension" ||
          config.rpc === "obtener_atributos_vinculacion";

        // Validar los parámetros requeridos.
        if (
          requiereParametros &&
          (
            typeof config.parametros?._opcion !== "string" ||
            !config.parametros._opcion.trim()
          )
        ) {
          throw new Error(
            `Falta el parámetro _opcion para ${config.rpc}.`
          );
        }

        // Ejecutar la función RPC.
        const {
          data: opciones,
          error: errorOpciones
        } = await supabase.rpc(
          config.rpc,
          requiereParametros
            ? config.parametros
            : undefined
        );

        if (errorOpciones) {
          throw errorOpciones;
        }

        // Validar el catálogo obtenido.
        if (!Array.isArray(opciones)) {
          throw new Error(
            `El catálogo de ${campo.etiqueta} no es válido.`
          );
        }

        const opcionesValidas = opciones.filter(
          (opcion): opcion is string =>
            typeof opcion === "string"
        );

        if (
          opcionesValidas.length !== opciones.length
        ) {
          throw new Error(
            `El catálogo de ${campo.etiqueta} contiene valores inválidos.`
          );
        }

        return [
          campo.nombre,
          [...new Set(opcionesValidas)]
        ];

      }

      throw new Error(
        `El campo ${campo.etiqueta} no tiene un catálogo configurado.`
      );

    }
  )

);

const nuevosCatalogos: Catalogos =
  Object.fromEntries(entradasCatalogos);



        // Obtener cursos únicamente cuando sea necesario.
        let nuevosCursos: Curso[] = [];

        const requiereCursos = esquema.campos.some(
          campo => campo.tipo === "curso"
        );

        if (requiereCursos) {

          const {
            data: datosCursos,
            error: errorCursos
          } = await supabase.rpc(
            "obtener_cursos_docencia"
          );

          if (errorCursos) {
            throw errorCursos;
          }

          if (!Array.isArray(datosCursos)) {
            throw new Error(
              "No se pudo obtener el catálogo de cursos."
            );
          }

          nuevosCursos = datosCursos as Curso[];
        }

        // Evitar actualizar un componente desmontado.
if (!vigente) return;

const valoresIniciales =
  esEdicion && datosIniciales
    ? prepararDatosIniciales(
        esquema.campos,
        datosIniciales,
        nuevosCatalogos
      )
    : obtenerValoresIniciales(esquema.campos);

reset(valoresIniciales);

setCatalogos(nuevosCatalogos);
setCursos(nuevosCursos);
setConfiguracion(esquema);

      } catch (error) {

        console.error(
          "Error al cargar el formulario:",
          error
        );

        if (vigente) {
          setErrorCarga(
            "No fue posible cargar la configuración del formulario."
          );
        }

      } finally {

        if (vigente) {
          setCargando(false);
        }

      }

    };

    cargarFormulario();

    return () => {
      vigente = false;
    };

  }, [tabla, reset, esEdicion, datosIniciales]);

  // ------------------------------------------------
  // Registrar una actividad.
  // ------------------------------------------------

  
const onSubmit = async (data: DatosFormulario) => {

  if (!configuracion) return;

  setMensajeError("");
  setMensajeExito("");

  try {

    // Preparar los datos utilizando la función existente.
    const datosPreparados = prepararDatos(
      configuracion.campos,
      data
    );

    // MODO EDICIÓN
    if (props.modo === "edicion") {

      // No enviar columnas inmutables.
      delete datosPreparados.nombre_profesor;
      delete datosPreparados.id;

      const { error } = await supabase.rpc(
        "actualizar_actividad",
        {
          _tabla: tabla,
          _id: props.idActividad,
          _datos: datosPreparados
        }
      );

      if (error) throw error;

      setMensajeExito(
        "La actividad se corrigió correctamente."
      );

    } else {

      // MODO REGISTRO
      const { error } = await supabase.rpc(
        "insertar_actividad",
        {
          _tabla: tabla,
          _datos: datosPreparados
        }
      );

      if (error) throw error;

      const profesorActual =
        datosPreparados.nombre_profesor;

      reset({
        ...obtenerValoresIniciales(
          configuracion.campos
        ),
        nombre_profesor: profesorActual
      });

      setMensajeExito(
        "La actividad se registró correctamente."
      );

    }

  } catch (error) {

    console.error(
      "Error al guardar la actividad:",
      error
    );

    const mensaje =
      typeof error === "object" &&
      error !== null &&
      "message" in error
        ? String(error.message)
        : "No fue posible guardar la actividad.";

    setMensajeError(mensaje);

    return;

  }

  // Notificar al componente padre.
  onExito?.();

};


  // ------------------------------------------------
  // Estados de carga.
  // ------------------------------------------------

  if (cargando) {
    return (
      <p className="text-gray-500">
        Cargando formulario...
      </p>
    );
  }

  if (errorCarga) {
    return (
      <p className="text-red-600">
        {errorCarga}
      </p>
    );
  }

  if (!configuracion) {
    return null;
  }

  // ------------------------------------------------
  // Renderizar formulario.
  // ------------------------------------------------

  return (

    <FormProvider {...methods}>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >

        <fieldset
          disabled={isSubmitting}
          className="flex flex-col gap-4 min-w-0"
        >

          {configuracion.campos.map(campo => (

            <CampoDinamico
              key={campo.nombre}
              campo={campo}
              opciones={catalogos[campo.nombre]}
              cursos={cursos}
              deshabilitado={isSubmitting}
              modo={modo}
            />

          ))}

        </fieldset>

        {mensajeError && (
          <p
            role="alert"
            className="text-red-600"
          >
            {mensajeError}
          </p>
        )}

        {mensajeExito && (
          <p
            role="status"
            className="text-green-700"
          >
            {mensajeExito}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="
            bg-blue-950
            text-white
            px-4 py-2
            rounded
            w-fit
            cursor-pointer
            disabled:opacity-50
          "
        >
          {isSubmitting
            ? "Guardando..."
            : esEdicion
              ? "Guardar cambios"
              : "Registrar actividad"}
        </button>

      </form>

    </FormProvider>

  );
}