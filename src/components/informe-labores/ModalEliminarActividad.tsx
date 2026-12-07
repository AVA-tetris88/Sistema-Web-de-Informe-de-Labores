
import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";

import Modal from "../Modal";

import type { FilaActividad } from "../../types/informe-labores/formulario";

type ModalEliminarActividadProps = {
  tabla: string;
  actividad: FilaActividad;
  onCerrar: () => void;
  onExito: () => void;
};

export default function ModalEliminarActividad({
  tabla,
  actividad,
  onCerrar,
  onExito
}: ModalEliminarActividadProps) {

  const [eliminando, setEliminando] =
    useState(false);

  const [mensajeError, setMensajeError] =
    useState("");

  // Obtener un nombre representativo de la actividad.
  const nombreActividad = String(
    actividad.nombre_actividad ??
    actividad.nombre_capacitacion ??
    actividad.nombre_premio ??
    actividad.titulo_TFG ??
    actividad.nombre_curso ??
    actividad.cita ??
    actividad.tipo_actividad ??
    "Actividad seleccionada"
  );

  const eliminarActividad = async () => {

    if (eliminando) return;

    setEliminando(true);
    setMensajeError("");

    try {

      const { data, error } = await supabase.rpc(
        "eliminar_actividad",
        {
          _tabla: tabla,
          _id: actividad.id
        }
      );

      if (error) throw error;

      if (data !== true) {
        throw new Error(
          "No se pudo confirmar la eliminación."
        );
      }

    } catch (error) {

      console.error(
        "Error al eliminar la actividad:",
        error
      );

      const mensaje =
        typeof error === "object" &&
        error !== null &&
        "message" in error
          ? String(error.message)
          : "No fue posible eliminar la actividad.";

      setMensajeError(mensaje);

      return;

    } finally {

      setEliminando(false);

    }

    onExito();

  };

  return (

    <Modal
      titulo="Eliminar actividad"
      ancho="pequeno"
      onCerrar={onCerrar}
      bloqueado={eliminando}
    >

      <div className="flex flex-col gap-4">

        <p className="font-medium">
          ¿Está seguro de que desea eliminar
          esta actividad?
        </p>

        <div className="
          border border-gray-300
          bg-gray-50
          rounded
          p-4
          flex flex-col gap-2
          wrap-break-word
        ">

          <p>
            <strong>Actividad:</strong>{" "}
            {nombreActividad}
          </p>

          <p>
            <strong>Profesor:</strong>{" "}
            {String(
              actividad.nombre_profesor ?? "—"
            )}
          </p>

        </div>

        <p className="
          text-red-700
          bg-red-50
          border border-red-200
          rounded
          p-3
          text-sm
        ">
          La actividad será eliminada
          permanentemente. Esta acción no
          se puede deshacer.
        </p>

        {mensajeError && (
          <p
            role="alert"
            className="text-red-600"
          >
            {mensajeError}
          </p>
        )}

        <div className="
          flex flex-wrap
          justify-end gap-3
          border-t border-gray-200
          pt-4
        ">

          <button
            type="button"
            disabled={eliminando}
            onClick={onCerrar}
            className="
              border border-gray-300
              px-4 py-2
              rounded
              cursor-pointer
              hover:bg-gray-100
              disabled:opacity-50
            "
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={eliminando}
            onClick={eliminarActividad}
            className="
              bg-red-700
              hover:bg-red-800
              text-white
              px-4 py-2
              rounded
              cursor-pointer
              disabled:opacity-50
            "
          >
            {eliminando
              ? "Eliminando..."
              : "Eliminar actividad"}
          </button>

        </div>

      </div>

    </Modal>

  );

}
