
import { useFormContext, useWatch, Controller } from "react-hook-form";

import NombreProfesor from "./NombreProfesor";

import { VALOR_OTRO } from "../../types/informe-labores/formulario";

import type {CampoFormulario, Curso, DatosFormulario, ModoFormulario} from "../../types/informe-labores/formulario";

type CampoDinamicoProps = {
  campo: CampoFormulario;
  opciones?: string[];
  cursos?: Curso[];
  deshabilitado?: boolean;
  modo?: ModoFormulario;
};

const ESTILO_CAMPO =
  "border border-gray-300 rounded px-3 py-2 disabled:bg-gray-100";

export default function CampoDinamico({
  campo,
  opciones = [],
  cursos = [],
  deshabilitado = false,
  modo = "registro"
}: CampoDinamicoProps) {

  const {
    register,
    control,
    setValue,
    formState: { errors }
  } = useFormContext<DatosFormulario>();

  const valorActual = useWatch({
    control,
    name: campo.nombre
  });

  const configuracion = campo.configuracion;

  const mensajeObligatorio = campo.obligatorio
    ? `El campo ${campo.etiqueta} es obligatorio.`
    : false;

  const errorCampo = errors[campo.nombre];

  const mensajeError =
    typeof errorCampo?.message === "string"
      ? errorCampo.message
      : "";

  // Generar el elemento correspondiente.
  function renderizarCampo() {

    switch (campo.tipo) {

      // Nombre del profesor.
      case "profesor":

  if (modo === "edicion") {
    return (
      <div className="flex flex-col gap-1">

        <label
          htmlFor={campo.nombre}
          className="font-medium"
        >
          Nombre del profesor
        </label>

        <input
          id={campo.nombre}
          type="text"
          readOnly
          className={`${ESTILO_CAMPO} bg-gray-100`}
          {...register(campo.nombre)}
        />

        <p className="text-sm text-gray-500">
          El propietario de la actividad no puede modificarse.
        </p>

      </div>
    );
  }

  return <NombreProfesor />;

      // Select convencional.
      case "select":
        return (
          <>
            <select
              id={campo.nombre}
              disabled={deshabilitado}
              className={ESTILO_CAMPO}
              {...register(campo.nombre, {
                required: mensajeObligatorio
              })}
            >
              <option value="">
                Seleccione una opción
              </option>

              {opciones.map(opcion => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}

              {campo.permite_otro && (
                <option value={VALOR_OTRO}>
                  Otro
                </option>
              )}

            </select>

            {campo.permite_otro &&
              valorActual === VALOR_OTRO && (

              <input
                type="text"
                placeholder="Especifique otra opción"
                disabled={deshabilitado}
                className={ESTILO_CAMPO}
                {...register(`${campo.nombre}_otro`, {
                  validate: valor =>
                    (
                      typeof valor === "string" &&
                      valor.trim() !== ""
                    ) || "Debe especificar otra opción."
                })}
              />

            )}

            {valorActual === VALOR_OTRO &&
              errors[`${campo.nombre}_otro`]?.message && (

              <p className="text-red-600 text-sm">
                {String(
                  errors[`${campo.nombre}_otro`]?.message
                )}
              </p>

            )}
          </>
        );

      // Selects emparejados de cursos.
      case "curso": {

        const atributo =
          configuracion.atributo === "codigo"
            ? "codigo"
            : "nombre";

        return (
          <Controller
            name={campo.nombre}
            control={control}
            rules={{
              required: mensajeObligatorio
            }}
            render={({ field }) => (

              <select
                id={campo.nombre}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                disabled={deshabilitado}
                className={ESTILO_CAMPO}

                value={
                  cursos.find(
                    curso =>
                      curso[atributo] === field.value
                  )?.id ?? ""
                }

                onChange={e => {

                  const cursoSeleccionado = cursos.find(
                    curso =>
                      String(curso.id) === e.target.value
                  );

                  setValue(
                    "nombre_curso",
                    cursoSeleccionado?.nombre ?? "",
                    {
                      shouldValidate: true,
                      shouldDirty: true
                    }
                  );

                  setValue(
                    "codigo",
                    cursoSeleccionado?.codigo ?? "",
                    {
                      shouldValidate: true,
                      shouldDirty: true
                    }
                  );

                }}
              >

                <option value="">
                  Seleccione un curso
                </option>

                {cursos.map(curso => (
                  <option
                    key={curso.id}
                    value={curso.id}
                  >
                    {curso[atributo]}
                  </option>
                ))}

              </select>

            )}
          />
        );
      }

      // Campos numéricos.
      case "number":
        return (
          <input
            id={campo.nombre}
            type="number"
            disabled={deshabilitado}
            className={ESTILO_CAMPO}

            min={configuracion.min}
            max={configuracion.max}

            step={
              configuracion.step ??
              (
                ["int2", "int4", "int8"]
                  .includes(campo.tipo_dato)
                  ? 1
                  : "any"
              )
            }

            placeholder={configuracion.placeholder}

            {...register(campo.nombre, {
              required: mensajeObligatorio,

              min: configuracion.min !== undefined
                ? {
                    value: configuracion.min,
                    message:
                      `El valor mínimo es ${configuracion.min}.`
                  }
                : undefined,

              max: configuracion.max !== undefined
                ? {
                    value: configuracion.max,
                    message:
                      `El valor máximo es ${configuracion.max}.`
                  }
                : undefined
            })}
          />
        );

      // Campos de fecha.
      case "date":
        return (
          <input
            id={campo.nombre}
            type="date"
            disabled={deshabilitado}
            className={ESTILO_CAMPO}
            {...register(campo.nombre, {
              required: mensajeObligatorio
            })}
          />
        );

      // Campos booleanos.
      case "checkbox":
        return (
          <input
            id={campo.nombre}
            type="checkbox"
            disabled={deshabilitado}
            className="w-5 h-5 cursor-pointer"
            {...register(campo.nombre)}
          />
        );

      // Textos extensos.
      case "textarea":
        return (
          <textarea
            id={campo.nombre}
            rows={4}
            disabled={deshabilitado}
            className={ESTILO_CAMPO}
            placeholder={configuracion.placeholder}
            {...register(campo.nombre, {
              required: mensajeObligatorio
            })}
          />
        );

      // Listas separadas por comas.
      case "lista_json":
        return (
          <>
            <textarea
              id={campo.nombre}
              rows={3}
              disabled={deshabilitado}
              className={ESTILO_CAMPO}
              placeholder={
                configuracion.placeholder ??
                "Ingrese los elementos separados por comas"
              }
              {...register(campo.nombre, {
                required: mensajeObligatorio
              })}
            />

            <p className="text-sm text-gray-500">
              Separe cada elemento mediante una coma.
            </p>
          </>
        );

      // Objetos JSONB con varios subcampos.
      case "objeto_json":
        return (
          <div className="border border-gray-300 rounded p-4 flex flex-col gap-3">

            {configuracion.campos?.map(subcampo => {

              const nombreSubcampo =
                `${campo.nombre}.${subcampo.nombre}`;

              return (
                <div
                  key={nombreSubcampo}
                  className="flex flex-col gap-1"
                >

                  <label
                    htmlFor={nombreSubcampo}
                    className="font-medium"
                  >
                    {subcampo.etiqueta}
                  </label>

                  <input
                    id={nombreSubcampo}
                    type={subcampo.tipo}
                    disabled={deshabilitado}
                    className={ESTILO_CAMPO}
                    {...register(nombreSubcampo, {
                      required: subcampo.obligatorio
                        ? `${subcampo.etiqueta} es obligatorio.`
                        : false
                    })}
                  />

                </div>
              );

            })}

          </div>
        );

      // JSONB sin configuración específica.
      case "jsonb":
        return (
          <textarea
            id={campo.nombre}
            rows={4}
            disabled={deshabilitado}
            className={ESTILO_CAMPO}
            placeholder='{"clave": "valor"}'
            {...register(campo.nombre, {
              required: mensajeObligatorio
            })}
          />
        );

      // Input de texto convencional.
      case "text":
      default:
        return (
          <input
            id={campo.nombre}
            type="text"
            disabled={deshabilitado}
            className={ESTILO_CAMPO}
            placeholder={configuracion.placeholder}
            {...register(campo.nombre, {
              required: mensajeObligatorio
            })}
          />
        );
    }
  }

  // NombreProfesor ya genera su propio label.
  if (campo.tipo === "profesor") {
    return renderizarCampo();
  }

  return (
    <div className="flex flex-col gap-1">

      <label
        htmlFor={campo.nombre}
        className="font-medium"
      >
        {campo.etiqueta}

        {campo.obligatorio && (
          <span className="text-red-600"> *</span>
        )}

      </label>

      {renderizarCampo()}

      {mensajeError && (
        <p className="text-red-600 text-sm">
          {mensajeError}
        </p>
      )}

    </div>
  );
}
