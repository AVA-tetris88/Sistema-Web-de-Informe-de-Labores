
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { supabase } from "../lib/supabaseClient";

import TablaUsuarios from "../components/gestion-usuarios/TablaUsuarios";
import ModalAgregarUsuario from "../components/gestion-usuarios/ModalAgregarUsuarios"
import ModalEliminarUsuario from "../components/gestion-usuarios/ModalEliminarUsuarios";

import {
  obtenerUsuarios,
  normalizarRol
} from "../types/gestion-usuarios/usuarios";

import type { Usuario } from "../types/gestion-usuarios/usuarios";

export default function GestionUsuarios() {

  const navigate = useNavigate();

  const [usuarios, setUsuarios] =
    useState<Usuario[]>([]);

  const [idUsuarioActual, setIdUsuarioActual] =
    useState("");

  const [autorizado, setAutorizado] =
    useState(false);

  const [cargando, setCargando] =
    useState(true);

  const [mensajeError, setMensajeError] =
    useState("");

  const [mensajeExito, setMensajeExito] =
    useState("");

  const [mostrarModalAgregar, setMostrarModalAgregar] =
    useState(false);

  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<Usuario | null>(null);

  // Consultar usuarios al ingresar a la página.
  useEffect(() => {

    let vigente = true;

    async function inicializar() {

      try {

        const {
          data: { user },
          error: errorUsuario
        } = await supabase.auth.getUser();

        if (!vigente) return;

        if (errorUsuario || !user) {

          navigate("/", { replace: true });
          return;

        }

        const {
          data: perfil,
          error: errorPerfil
        } = await supabase
          .from("perfiles")
          .select("rol")
          .eq("id_usuario", user.id)
          .single();

        if (!vigente) return;

        if (errorPerfil) {
          throw new Error(errorPerfil.message);
        }

        if (
          normalizarRol(perfil?.rol) !== "administrador"
        ) {

          navigate("/inicio", {
            replace: true
          });

          return;

        }

        setIdUsuarioActual(user.id);
        setAutorizado(true);

        const datos = await obtenerUsuarios();

        if (vigente) {
          setUsuarios(datos);
        }

      } catch (error) {

        if (vigente) {

          setMensajeError(
            error instanceof Error
              ? error.message
              : "No fue posible consultar los usuarios."
          );

        }

      } finally {

        if (vigente) {
          setCargando(false);
        }

      }

    }

    inicializar();

    return () => {
      vigente = false;
    };

  }, [navigate]);

  // Actualizar la tabla.
  async function cargarUsuarios() {

    setCargando(true);
    setMensajeError("");

    try {

      const datos = await obtenerUsuarios();

      setUsuarios(datos);

    } catch (error) {

      setMensajeError(
        error instanceof Error
          ? error.message
          : "No fue posible actualizar la tabla."
      );

    } finally {

      setCargando(false);

    }

  }

  // Operación de creación exitosa.
  function usuarioCreado() {

    setMostrarModalAgregar(false);

    setMensajeExito(
      "Usuario creado correctamente."
    );

    void cargarUsuarios();

  }

  // Operación de eliminación exitosa.
  function usuarioEliminado() {

    setUsuarioSeleccionado(null);

    setMensajeExito(
      "Usuario eliminado correctamente."
    );

    void cargarUsuarios();

  }

  // Contadores por rol.
  const cantidadProfesores = usuarios.filter(
    (usuario) =>
      normalizarRol(usuario.rol) === "profesor"
  ).length;

  const cantidadDireccion = usuarios.filter(
    (usuario) =>
      normalizarRol(usuario.rol) === "direccion"
  ).length;

  const cantidadAdministradores = usuarios.filter(
    (usuario) =>
      normalizarRol(usuario.rol) === "administrador"
  ).length;

  return (

    <div className="siwil-workspace flex min-h-screen">

      {/* Panel lateral */}

      <aside className="
        w-1/5 min-w-48
        bg-amber-100
        p-5 flex flex-col gap-4
      ">

        <h2 className="text-xl font-bold">
          Acciones
        </h2>

        <button
          onClick={() => navigate("/inicio")}
          className="
            bg-white rounded px-4 py-2
            cursor-pointer
          "
        >
          Volver al inicio
        </button>

        {autorizado && (

          <button
            type="button"
            disabled={cargando}
            onClick={() => {

              setMensajeExito("");
              setMostrarModalAgregar(true);

            }}
            className="
              bg-blue-950 text-white
              rounded px-4 py-2
              cursor-pointer
              disabled:opacity-50
            "
          >
            Agregar usuario
          </button>

        )}

      </aside>

      {/* Contenido principal */}

      <main className="
        flex-1 min-w-0 p-8
        flex flex-col gap-6
      ">

        <h1 className="text-2xl font-bold text-blue-950">
          Gestión de usuarios
        </h1>

        {mensajeError && (

          <p
            role="alert"
            className="
              bg-red-50 text-red-700
              border border-red-200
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
              bg-green-50 text-green-700
              border border-green-200
              rounded p-3
            "
          >
            {mensajeExito}
          </p>

        )}

        {autorizado && (

          <>

            {/* Resumen de usuarios */}

            <div className="
              grid grid-cols-1
              md:grid-cols-3 gap-4
            ">

              <div className="
                border border-gray-300
                rounded-lg p-4
              ">

                <p className="text-gray-600">
                  Profesores
                </p>

                <p className="text-3xl font-bold">
                  {cantidadProfesores}
                </p>

              </div>

              <div className="
                border border-gray-300
                rounded-lg p-4
              ">

                <p className="text-gray-600">
                  Dirección
                </p>

                <p className="text-3xl font-bold">
                  {cantidadDireccion}
                </p>

              </div>

              <div className="
                border border-gray-300
                rounded-lg p-4
              ">

                <p className="text-gray-600">
                  Administradores
                </p>

                <p className="text-3xl font-bold">
                  {cantidadAdministradores}
                </p>

              </div>

            </div>

            {cargando ? (

              <p>Cargando usuarios...</p>

            ) : (

              <TablaUsuarios
                usuarios={usuarios}
                idUsuarioActual={idUsuarioActual}
                onEliminar={(usuario) => {

                  setMensajeExito("");
                  setUsuarioSeleccionado(usuario);

                }}
              />

            )}

          </>

        )}

        {!autorizado && cargando && (

          <p>Verificando permisos...</p>

        )}

      </main>

      {/* Modal de creación */}

      {autorizado && mostrarModalAgregar && (

        <ModalAgregarUsuario
          onCerrar={() =>
            setMostrarModalAgregar(false)
          }
          onExito={usuarioCreado}
        />

      )}

      {/* Modal de eliminación */}

      {autorizado && usuarioSeleccionado && (

        <ModalEliminarUsuario
          usuario={usuarioSeleccionado}
          onCerrar={() =>
            setUsuarioSeleccionado(null)
          }
          onExito={usuarioEliminado}
        />

      )}

    </div>

  );

}
