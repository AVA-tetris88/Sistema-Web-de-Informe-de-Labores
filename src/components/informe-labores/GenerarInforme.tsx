
import { useState } from "react";

import { ACTIVIDADES } from "../../types/informe-labores/actividades";
import { generarInformeExcel } from "../../types/informe-labores/informe";

export default function GenerarInforme() {

  const totalActividades =
    Object.keys(ACTIVIDADES).length;

  const [generando, setGenerando] =
    useState(false);

  const [completadas, setCompletadas] =
    useState(0);

  const [actividadActual, setActividadActual] =
    useState("");

  const [mensajeError, setMensajeError] =
    useState("");

  const [mensajeExito, setMensajeExito] =
    useState("");

  const porcentaje = Math.round(
    (completadas / totalActividades) * 100
  );

  const descargarInforme = async () => {

    if (generando) return;

    setGenerando(true);
    setCompletadas(0);
    setActividadActual("");
    setMensajeError("");
    setMensajeExito("");

    try {

      await generarInformeExcel({

        onProgreso: (progreso) => {

          setCompletadas(
            progreso.completadas
          );

          setActividadActual(
            progreso.actividad
          );

        }

      });

      setMensajeExito(
        "El informe se generó correctamente."
      );

    } catch (error) {

      console.error(
        "Error al generar el informe:",
        error
      );

      setMensajeError(
        error instanceof Error
          ? error.message
          : "No fue posible generar el informe."
      );

    } finally {

      setGenerando(false);

    }

  };

  return (

    <div className="flex flex-col gap-6 max-w-3xl">

      <div className="flex flex-col gap-2">

        <h2 className="text-2xl font-bold text-blue-950">
          Informe general de labores
        </h2>

        <p className="text-gray-600">

          Genere un documento Excel que contenga
          todas las actividades registradas por
          los docentes de la Escuela de Agronomía.

        </p>

      </div>

      {/* Información del documento */}

      <div className="
        border border-gray-300
        rounded-lg
        bg-gray-50
        p-5
        flex flex-col gap-3
      ">

        <h3 className="font-bold">
          Contenido del informe
        </h3>

        <p>
          Formato: Excel (.xlsx)
        </p>

        <p>
          Cantidad de hojas: {totalActividades}
        </p>

        <p>
          Alcance: todas las actividades registradas.
        </p>

      </div>

      {/* Progreso de generación */}

      {generando && (

        <div className="
          flex flex-col gap-2
          border border-gray-300
          rounded
          p-4
        ">

          <div className="flex justify-between">

            <span className="font-medium">
              Generando informe...
            </span>

            <span>
              {porcentaje}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-valuenow={porcentaje}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Generación del informe"
            className="
              w-full h-3
              bg-gray-200
              rounded-full
              overflow-hidden
            "
          >

            <div
              className="
                bg-green-700
                h-full
                transition-all
                duration-300
              "
              style={{
                width: `${porcentaje}%`
              }}
            />

          </div>

          <p className="text-sm text-gray-600">

            {completadas === totalActividades
              ? "Preparando archivo Excel..."
              : actividadActual}

          </p>

          <p className="text-sm text-gray-600">
            {completadas} de {totalActividades}
            {" "}hojas generadas.
          </p>

        </div>

      )}

      {/* Mensajes */}

      {mensajeError && (

        <p
          role="alert"
          className="
            bg-red-50
            border border-red-200
            text-red-700
            rounded p-3
          "
        >
          {mensajeError}
        </p>

      )}

      {mensajeExito && (

        <p
          role="status"
          className="
            bg-green-50
            border border-green-200
            text-green-700
            rounded p-3
          "
        >
          {mensajeExito}
        </p>

      )}

      {/* Botón de generación */}

      <button
        type="button"
        disabled={generando}
        onClick={descargarInforme}
        className="
          bg-green-700
          hover:bg-green-800
          text-white
          font-medium
          rounded
          px-5 py-3
          w-fit
          cursor-pointer
          disabled:opacity-50
          disabled:cursor-not-allowed
        "
      >

        {generando
          ? "Generando informe..."
          : "Generar y descargar informe Excel"}

      </button>

    </div>

  );

}
