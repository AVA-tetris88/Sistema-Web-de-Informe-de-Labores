
import { supabase } from "../../lib/supabaseClient";
import { FunctionsHttpError } from "@supabase/supabase-js";

export const ROLES = [
  "Profesor",
  "Dirección",
  "Administrador"
] as const;

export type Rol = typeof ROLES[number];

export type Usuario = {
  id: string;
  id_usuario: string | null;
  nombre: string;
  correo: string;
  rol: string | null;
};

export type NuevoUsuario = {
  nombre: string;
  correo: string;
  contrasena: string;
  rol: Rol;
};

export function normalizarRol(rol: unknown): string {

  return String(rol ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

}

// Consultar los usuarios registrados.
export async function obtenerUsuarios(): Promise<Usuario[]> {

  const { data, error } = await supabase
    .from("perfiles")
    .select("id, id_usuario, nombre, correo, rol")
    .order("nombre", {
      ascending: true
    });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];

}

// Función auxiliar para invocar la Edge Function.
async function ejecutarGestionUsuarios(
  body: Record<string, unknown>
): Promise<void> {

  const { data, error } =
    await supabase.functions.invoke(
      "gestion-usuarios",
      { body }
    );

  if (error) {

    if (error instanceof FunctionsHttpError) {

      const contenido = await error.context
        .json()
        .catch(() => null);

      throw new Error(
        contenido?.error ?? error.message
      );

    }

    throw new Error(error.message);

  }

  if (data?.error) {
    throw new Error(data.error);
  }

}

// Crear un usuario.
export async function crearUsuario(
  usuario: NuevoUsuario
): Promise<void> {

  await ejecutarGestionUsuarios({
    accion: "crear",
    ...usuario
  });

}

// Eliminar un usuario.
export async function eliminarUsuario(
  id: string
): Promise<void> {

  await ejecutarGestionUsuarios({
    accion: "eliminar",
    id
  });

}
