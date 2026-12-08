
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useLocation, useNavigate } from "react-router-dom";

import ConsultaActividades from "../components/informe-labores/ConsultaActividades";
import FormularioDinamico from "../components/informe-labores/FormularioDinamico";
import GenerarInforme from "../components/informe-labores/GenerarInforme";

import { ACTIVIDADES } from "../types/informe-labores/actividades";
import type { TipoActividad } from "../types/informe-labores/actividades";

type Accion = "registro" | "consulta" | "informe";

type Rol = "profesor" | "direccion";

type Perfil = {
  nombre: string;
  rol: Rol;
};

export default function InformeLabores() {

  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const actividadInicial = location.state?.actividad;

  // Tipo de actividad seleccionado desde Inicio.
  const [actividad, setActividad] = useState<TipoActividad>(
    typeof actividadInicial === "string" &&
    Object.prototype.hasOwnProperty.call(
      ACTIVIDADES,
      actividadInicial
    )
      ? (actividadInicial as TipoActividad)
      : "extension"
  );

  // Siempre se comienza mostrando el registro.

  // Información de la actividad seleccionada.
  const actividadActual = ACTIVIDADES[actividad];
  const [accion, setAccion] = useState<Accion>("registro");
  // Obtener el perfil del usuario autenticado.
  useEffect(() => {

    let vigente = true;

    const obtenerPerfil = async () => {

      try {

        const {
          data: { user },
          error: errorUsuario,
        } = await supabase.auth.getUser();

        if (errorUsuario || !user) {
          throw new Error(
            "No se pudo obtener el usuario autenticado."
          );
        }

        const { data, error } = await supabase
          .from("perfiles")
          .select("nombre, rol")
          .eq("id", user.id)
          .single();

        if (error) {
          throw error;
        }

        const rol = String(data.rol)
          .trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");

        if (rol !== "profesor" && rol !== "direccion") {
          throw new Error("El rol del usuario no es válido.");
        }

        if (vigente) {
          setPerfil({
            nombre: data.nombre,
            rol: rol
          });
        }

      } catch (error) {

        console.error("Error al obtener el perfil:", error);

        if (vigente) {
          setErrorPerfil(
            "No se pudo obtener el perfil del usuario."
          );
        }

      } finally {

        if (vigente) {
          setCargandoPerfil(false);
        }

      }
    };

    obtenerPerfil();

    return () => {
      vigente = false;
    };

  }, []);
  return (
    <div className="siwil-workspace flex min-h-screen w-full">

      {/* Panel de control */}
      <section className="w-1/5 bg-amber-100 border-r border-gray-200 shadow-[6px_0_15px_-3px_rgba(0,0,0,0.1)] z-10 p-4">

        <h3 className="text-lg font-bold mb-4">
          Acciones
        </h3>

        <div className="flex flex-col gap-4">

          <button
            type="button"
            className="bg-blue-950 text-white px-3 py-2 rounded w-min mx-auto whitespace-nowrap cursor-pointer"
            onClick={() => navigate("/inicio")}
          >
            Volver al inicio
          </button>

          {perfil?.rol === "profesor" && (
          <button
            type="button"
            className={`${
              accion === "registro"
                ? "bg-blue-700"
                : "bg-blue-950"
            } text-white px-3 py-2 rounded w-min mx-auto cursor-pointer`}
            onClick={() => setAccion("registro")}
          >
            Registrar
          </button>
          )}
          <button
            type="button"
            className={`${
              accion === "consulta"
                ? "bg-blue-700"
                : "bg-blue-950"
            } text-white px-3 py-2 rounded mx-auto whitespace-nowrap cursor-pointer`}
            onClick={() => setAccion("consulta")}
          >
            Ver Actividades
          </button>

          {perfil?.rol === "direccion" && (

          <button
              type="button"
              onClick={() => setAccion("informe")}
              className={`
                px-4 py-2
                rounded
                cursor-pointer text-white 
                ${
                  accion === "informe"
                    ? "bg-blue-700"
                    : "bg-blue-950"
                }
              `}
            >
              Generar informe
            </button>

          )}

        </div>
      </section>

      {/* Contenido principal */}
      <section className="w-4/5 min-w-0 p-8">

        {/* Selector de actividades */}
        {accion !== "informe" && (
        <div className="flex flex-col gap-1 mb-6 max-w-xl">

          <label
            htmlFor="tipoActividad"
            className="font-medium"
          >
            Tipo de actividad
          </label>

          <select
            id="tipoActividad"
            value={actividad}
            onChange={(e) =>
              setActividad(e.target.value as TipoActividad)
            }
            className="border border-gray-300 rounded px-3 py-2"
          >
            {Object.entries(ACTIVIDADES).map(
              ([clave, datos]) => (
                <option key={clave} value={clave}>
                  {datos.nombre}
                </option>
              )
            )}
          </select>
            <h2 className="text-2xl font-bold mb-6">
          {accion === "registro" && perfil?.rol === "profesor"
            ? "Registro de actividades"
            : "Consulta de actividades"}
          {" — "}
          {actividadActual.nombre}
        </h2>
        </div>
        )}
        {/* Título dinámico */}
        

        {/* Renderizado condicional */}
        {cargandoPerfil ? (

          <p className="text-gray-500">
            Cargando perfil...
          </p>

        ) : errorPerfil ? (

          <p className="text-red-600">
            {errorPerfil}
          </p>

        ) : perfil ? (

          
  perfil && (

  <>
    {accion === "registro" && perfil.rol === "direccion" && setAccion("consulta")}
    {accion === "registro" && (

      <FormularioDinamico
        key={actividadActual.tabla}
        tabla={actividadActual.tabla}
      />

    )}

    {accion === "consulta" && (

      <ConsultaActividades
        tabla={actividadActual.tabla}
        nombreProfesor={perfil.nombre}
        rol={perfil.rol}
      />

    )}

    {accion === "informe" &&
      perfil.rol === "direccion" && (

        <GenerarInforme />

    )}

  </>

)
 

        ) : (

          <p className="text-gray-500">
            No se ha obtenido el perfil del usuario.
          </p>

        )}
        

      </section>
    </div>
  );
}
