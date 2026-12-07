
import { useState } from "react";
import type { Usuario } from "../../types/gestion-usuarios/usuarios";

type TablaUsuariosProps = {
  usuarios: Usuario[];
  idUsuarioActual: string;
  onEliminar: (usuario: Usuario) => void;
};

export default function TablaUsuarios({
  usuarios,
  idUsuarioActual,
  onEliminar
}: TablaUsuariosProps) {

  const [busqueda, setBusqueda] =
    useState("");

  function normalizarTexto(texto: string) {

    return texto
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  }

  const usuariosFiltrados = usuarios.filter(
    (usuario) => {

      const texto = normalizarTexto(
        `${usuario.nombre} ${usuario.correo} ${usuario.rol ?? ""}`
      );

      return texto.includes(
        normalizarTexto(busqueda)
      );

    }
  );

  return (

    <div className="flex flex-col gap-4">

      <input
        type="search"
        placeholder="Buscar por nombre, correo o rol..."
        value={busqueda}
        onChange={(e) =>
          setBusqueda(e.target.value)
        }
        className="
          border border-gray-300
          rounded px-3 py-2
          w-full max-w-md
        "
      />

      <div className="overflow-x-auto">

        <table className="
          w-full border-collapse
          border border-gray-300
        ">

          <thead className="bg-blue-950 text-white">

            <tr>

              <th className="p-3 text-left">
                Nombre
              </th>

              <th className="p-3 text-left">
                Correo
              </th>

              <th className="p-3 text-left">
                Rol
              </th>
              <th className="p-3 text-left">
                Estado
              </th>
              <th className="p-3">
                Acciones
              </th>

            </tr>

          </thead>

          <tbody>

            {usuariosFiltrados.map((usuario) => (

              <tr
                key={usuario.id}
                className="
                  border-b border-gray-300
                  even:bg-gray-50
                  hover:bg-blue-50
                "
              >

                <td className="p-3">
                  {usuario.nombre}
                </td>

                <td className="p-3">
                  {usuario.correo}
                </td>

                <td className="p-3">
                  {usuario.rol ?? "Sin asignar"}
                </td>

                <td className="p-3">

                  {usuario.id_usuario !== null ? (

                    <span className="text-green-700 font-medium">
                      Activo
                    </span>

                  ) : (

                    <span className="text-gray-500">
                      Eliminado
                    </span>

                  )}

                </td>

                <td className="p-3 text-center">

                  {usuario.id_usuario !== null ? (

                    <button
                      type="button"
                      disabled={
                        usuario.id_usuario === idUsuarioActual
                      }
                      onClick={() => onEliminar(usuario)}
                      className="
                        bg-red-700
                        hover:bg-red-800
                        text-white
                        px-3 py-2 rounded
                        cursor-pointer
                        disabled:opacity-40
                        disabled:cursor-not-allowed
                      "
                    >
                      Eliminar
                    </button>

                  ) : (

                    <span className="text-gray-400">
                      —
                    </span>

                  )}

                </td>

              </tr>

            ))}

            {usuariosFiltrados.length === 0 && (

              <tr>

                <td
                  colSpan={4}
                  className="p-6 text-center text-gray-500"
                >
                  No se encontraron usuarios.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

      <p className="text-sm text-gray-600">

        Mostrando {usuariosFiltrados.length}
        {" "}de {usuarios.length} usuarios.

      </p>

    </div>

  );

}
