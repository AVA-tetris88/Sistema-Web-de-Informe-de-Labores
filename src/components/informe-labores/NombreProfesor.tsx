
import { useEffect, useState } from "react";
import {
  useFormContext,
  useWatch,
  Controller
} from "react-hook-form";

import { supabase } from "../../lib/supabaseClient";

import type { DatosFormulario } from "../../types/informe-labores/formulario";

export const VALOR_OTRO = 'otro';

interface PerfilUsuario {
  nombre?: string | null;
  rol?: string | null;
}

const limpiarTextos = (lista: unknown): string[] =>
  Array.isArray(lista)
    ? lista
        .filter(
          (item): item is string =>
            typeof item === "string"
        )
        .map(item => item.trim())
        .filter(Boolean)
    : [];

export default function NombreProfesor() {

  const [profesores, setProfesores] =
    useState<string[]>([]);

  const [cargandoProfesor, setCargandoProfesor] =
    useState(true);

  const [errorCarga, setErrorCarga] =
    useState("");

  const {
    control,
    setValue,
    getValues,
    formState: { errors }
  } = useFormContext<DatosFormulario>();

  const nombreProfesor = useWatch({
    control,
    name: "nombre_profesor"
  });

  useEffect(() => {

    let vigente = true;

    async function cargarProfesorActual() {

      try {

        setCargandoProfesor(true);
        setErrorCarga("");

        const [resProfesores, resAuth] =
          await Promise.all([
            supabase.rpc("obtener_profesores"),
            supabase.auth.getUser()
          ]);

        if (resProfesores.error) {
          throw resProfesores.error;
        }

        if (resAuth.error || !resAuth.data.user) {
          throw new Error(
            "No se pudo obtener el usuario autenticado."
          );
        }

        const listaProfesores = [
          ...new Set(
            limpiarTextos(resProfesores.data)
          )
        ];

        let nombreAutoseleccionado = "";

        const usuario = resAuth.data.user;

        const {
          data: perfilesData,
          error: perfilError
        } = await supabase.rpc(
          "obtener_info_perfil",
          {
            _id_usuario: usuario.id
          }
        );

        if (perfilError) {
          throw perfilError;
        }

        const perfil: PerfilUsuario | undefined =
          Array.isArray(perfilesData)
            ? perfilesData[0]
            : perfilesData;

        const rolNormalizado = perfil?.rol
          ?.trim()
          .toLowerCase();

        const nombrePerfil =
          perfil?.nombre?.trim() || "";

        // Autoseleccionar al profesor autenticado.
        if (
          rolNormalizado === "profesor" &&
          nombrePerfil
        ) {

          nombreAutoseleccionado = nombrePerfil;

          if (
            !listaProfesores.includes(nombrePerfil)
          ) {
            listaProfesores.unshift(nombrePerfil);
          }
        }

        if (!vigente) {
          return;
        }

        setProfesores(listaProfesores);

        // No sobrescribir un valor existente.
        if (
          nombreAutoseleccionado &&
          !getValues("nombre_profesor")
        ) {

          setValue(
            "nombre_profesor",
            nombreAutoseleccionado,
            {
              shouldValidate: true,
              shouldDirty: false
            }
          );

        }

      } catch (error) {

        console.error(
          "Error cargando profesores:",
          error
        );

        if (vigente) {
          setErrorCarga(
            "No fue posible cargar los profesores."
          );
        }

      } finally {

        if (vigente) {
          setCargandoProfesor(false);
        }

      }
    }

    cargarProfesorActual();

    return () => {
      vigente = false;
    };

  }, [setValue, getValues]);

  return (
    <div className="flex flex-col gap-1">

      <label
        htmlFor="nombre_profesor"
        className="font-medium"
      >
        Nombre del profesor
        <span className="text-red-600"> *</span>
      </label>

      <Controller
        name="nombre_profesor"
        control={control}
        rules={{
          required: "Selecciona un profesor"
        }}
        render={({ field }) => (

          <select
            {...field}
            id="nombre_profesor"
            value={
              typeof nombreProfesor === "string"
                ? nombreProfesor
                : ""
            }
            disabled={
              cargandoProfesor || !!errorCarga
            }
            className="border border-gray-300 rounded px-3 py-2 bg-white"
          >

            <option value="">
              {cargandoProfesor
                ? "Cargando profesores..."
                : "Selecciona un profesor"}
            </option>

            {profesores.map(nombre => (

              <option key={nombre} value={nombre}>
                {nombre}
              </option>

            ))}

          </select>

        )}
      />

      {errorCarga && (
        <span className="text-red-600 text-sm">
          {errorCarga}
        </span>
      )}

      {typeof errors.nombre_profesor?.message ===
        "string" && (

        <span className="text-red-600 text-sm">
          {errors.nombre_profesor.message}
        </span>

      )}

    </div>
  );
}
