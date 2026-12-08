
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { supabase } from "../lib/supabaseClient";

import imgCerrarSesion from "../assets/cerrar_sesion.png";

import { ACTIVIDADES } from "../types/informe-labores/actividades";

import {
  normalizarRol
} from "../types/gestion-usuarios/usuarios";

type Rol =
  | "profesor"
  | "direccion"
  | "administrador";

type Perfil = {
  nombre: string;
  rol: Rol;
};

export default function Inicio() {

  const navigate = useNavigate();

  const [perfil, setPerfil] =
    useState<Perfil | null>(null);

  const [cargando, setCargando] =
    useState(true);

  const [mensajeError, setMensajeError] =
    useState("");

  // Obtener la información del usuario.
  useEffect(() => {

    let vigente = true;

    async function obtenerUsuario() {

      try {

        const {
          data: { user },
          error: errorUsuario
        } = await supabase.auth.getUser();

        if (!vigente) return;

        if (errorUsuario || !user) {

          navigate("/", {
            replace: true
          });

          return;

        }

        const {
          data,
          error
        } = await supabase
          .from("perfiles")
          .select("nombre, rol")
          .eq("id_usuario", user.id)
          .single();

        if (!vigente) return;

        if (error) {
          throw new Error(error.message);
        }

        const rol = normalizarRol(data.rol);

        if (
          rol !== "profesor" &&
          rol !== "direccion" &&
          rol !== "administrador"
        ) {

          throw new Error(
            "El usuario no tiene un rol válido asignado."
          );

        }

        setPerfil({
          nombre: data.nombre,
          rol
        });

      } catch (error) {

        if (vigente) {

          setMensajeError(
            error instanceof Error
              ? error.message
              : "No fue posible obtener el perfil."
          );

        }

      } finally {

        if (vigente) {
          setCargando(false);
        }

      }

    }

    obtenerUsuario();

    return () => {
      vigente = false;
    };

  }, [navigate]);

  // Cerrar sesión.
  async function cerrarSesion() {

    const { error } =
      await supabase.auth.signOut();

    if (error) {

      setMensajeError(error.message);
      return;

    }

    navigate("/", {
      replace: true
    });

  }

  // Redirigir al registro de una actividad.
  function redirigirActividad(
    actividad: string
  ) {

    navigate("/informe-labores", {
      state: {
        actividad
      }
    });

  }

  return (

    <div className="siwil-home p-8 flex flex-col gap-6">

      <section className="flex justify-end">

        <button
          type="button"
          onClick={cerrarSesion}
          className="
            flex items-center gap-2
            cursor-pointer
          "
        >

          <img
            src={imgCerrarSesion}
            alt=""
            className="w-6 h-6"
          />

          Cerrar sesión

        </button>

      </section>

      {cargando ? (

        <p>Cargando información del usuario...</p>

      ) : (

        <>

          {mensajeError && (

            <p
              role="alert"
              className="text-red-600"
            >
              {mensajeError}
            </p>

          )}

          {perfil && (

            <>

              <h1 className="
                text-2xl font-bold
                text-blue-950
              ">

                {perfil.rol === "administrador"
                  ? "Panel Principal - Administración"
                  : "Panel Principal - Informe de Labores"}

              </h1>

              <p>
                Bienvenido, {perfil.nombre}
              </p>

              {/* Panel de administración */}

              {perfil.rol === "administrador" && (

                <button
                  type="button"
                  onClick={() =>
                    navigate("/gestion-usuarios")
                  }
                  className="
                    bg-blue-950 text-white
                    rounded-lg px-6 py-4
                    w-fit cursor-pointer
                  "
                >

                  Gestión de usuarios

                </button>

              )}

              {/* Panel de informe de labores */}

              {(
                perfil.rol === "profesor" ||
                perfil.rol === "direccion"
              ) && (

                <div className="
                  grid grid-cols-1
                  md:grid-cols-2
                  lg:grid-cols-3
                  gap-4
                ">

                  {Object.entries(ACTIVIDADES).map(
                    ([clave, actividad]) => (

                      <button
                        key={clave}
                        type="button"
                        onClick={() =>
                          redirigirActividad(clave)
                        }
                        className="
                          bg-blue-950
                          hover:bg-blue-800
                          text-white
                          rounded-lg p-4
                          cursor-pointer
                        "
                      >

                        {actividad.nombre}

                      </button>

                    )
                  )}

                </div>

              )}

            </>

          )}

        </>

      )}

      <hr className="border-gray-300"/>

    </div>

  );

}
