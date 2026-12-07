
import { useState } from "react";

import Modal from "../../components/Modal";

import { eliminarUsuario } from "../../types/gestion-usuarios/usuarios";
import type { Usuario } from "../../types/gestion-usuarios/usuarios";

type ModalEliminarUsuarioProps = {
  usuario: Usuario;
  onCerrar: () => void;
  onExito: () => void;
};

export default function ModalEliminarUsuario({
  usuario,
  onCerrar,
  onExito
}: ModalEliminarUsuarioProps) {

  const [eliminando, setEliminando] =
    useState(false);

  const [mensajeError, setMensajeError] =
    useState("");

  const confirmarEliminacion = async () => {

    if (eliminando) return;

    setEliminando(true);
    setMensajeError("");

    try {

      if (!usuario.id_usuario) {

  setMensajeError(
    "Este usuario ya no tiene una cuenta activa."
  );

  return;

}

await eliminarUsuario(usuario.id_usuario);

      onExito();

    } catch (error) {

      setMensajeError(
        error instanceof Error
          ? error.message
          : "No fue posible eliminar el usuario."
      );

    } finally {

      setEliminando(false);

    }

  };

  return (

    <Modal
      titulo="Eliminar usuario"
      ancho="pequeno"
      bloqueado={eliminando}
      onCerrar={onCerrar}
    >

      <div className="flex flex-col gap-4">

        <p>
          ¿Está seguro de que desea eliminar
          al siguiente usuario?
        </p>

        <div className="
          bg-gray-50
          border border-gray-300
          rounded p-4
          flex flex-col gap-2
        ">

          <p>
            <strong>Nombre:</strong>
            {" "}{usuario.nombre}
          </p>

          <p>
            <strong>Correo:</strong>
            {" "}{usuario.correo}
          </p>

          <p>
            <strong>Rol:</strong>
            {" "}{usuario.rol ?? "Sin asignar"}
          </p>

        </div>

        <p className="text-red-700 text-sm">

          Esta acción eliminará definitivamente la cuenta
          de autenticación del usuario.

          Su perfil y las actividades académicas asociadas
          se conservarán como registros históricos.

        </p>

        {mensajeError && (

          <p
            role="alert"
            className="text-red-600 text-sm"
          >
            {mensajeError}
          </p>

        )}

        <div className="
          flex justify-end gap-3
          border-t border-gray-200 pt-4
        ">

          <button
            type="button"
            disabled={eliminando}
            onClick={onCerrar}
            className="
              border border-gray-300
              rounded px-4 py-2
              cursor-pointer
              disabled:opacity-50
            "
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={eliminando}
            onClick={confirmarEliminacion}
            className="
              bg-red-700 text-white
              rounded px-4 py-2
              cursor-pointer
              disabled:opacity-50
            "
          >

            {eliminando
              ? "Eliminando..."
              : "Eliminar usuario"}

          </button>

        </div>

      </div>

    </Modal>

  );

}
