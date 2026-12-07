
import { useState } from "react";
import { useForm } from "react-hook-form";

import Modal from "../../components/Modal";

import {
  crearUsuario,
  ROLES
} from "../../types/gestion-usuarios/usuarios";

import type { NuevoUsuario } from "../../types/gestion-usuarios/usuarios";

type ModalAgregarUsuarioProps = {
  onCerrar: () => void;
  onExito: () => void;
};

export default function ModalAgregarUsuario({
  onCerrar,
  onExito
}: ModalAgregarUsuarioProps) {

  const [mensajeError, setMensajeError] =
    useState("");

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting
    }
  } = useForm<NuevoUsuario>({
    defaultValues: {
      nombre: "",
      correo: "",
      contrasena: "",
      rol: "Profesor"
    }
  });

  const onSubmit = async (
    datos: NuevoUsuario
  ) => {

    setMensajeError("");

    try {

      await crearUsuario({
        ...datos,
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim()
      });

      onExito();

    } catch (error) {

      setMensajeError(
        error instanceof Error
          ? error.message
          : "No fue posible crear el usuario."
      );

    }

  };

  const ESTILO_CAMPO = `
    border border-gray-300
    rounded px-3 py-2
    w-full
    disabled:bg-gray-100
  `;

  return (

    <Modal
      titulo="Agregar usuario"
      ancho="pequeno"
      bloqueado={isSubmitting}
      onCerrar={onCerrar}
    >

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >

        <fieldset
          disabled={isSubmitting}
          className="flex flex-col gap-4"
        >

          {/* Nombre */}

          <div className="flex flex-col gap-1">

            <label
              htmlFor="nombre"
              className="font-medium"
            >
              Nombre completo
            </label>

            <input
              id="nombre"
              type="text"
              className={ESTILO_CAMPO}
              {...register("nombre", {
                required: "Ingrese el nombre.",
                validate: (valor) =>
                  valor.trim() !== "" ||
                  "Ingrese un nombre válido."
              })}
            />

            {errors.nombre && (

              <p className="text-red-600 text-sm">
                {errors.nombre.message}
              </p>

            )}

          </div>

          {/* Correo */}

          <div className="flex flex-col gap-1">

            <label
              htmlFor="correo"
              className="font-medium"
            >
              Correo electrónico
            </label>

            <input
              id="correo"
              type="email"
              autoComplete="off"
              className={ESTILO_CAMPO}
              {...register("correo", {
                required: "Ingrese el correo."
              })}
            />

            {errors.correo && (

              <p className="text-red-600 text-sm">
                {errors.correo.message}
              </p>

            )}

          </div>

          {/* Contraseña */}

          <div className="flex flex-col gap-1">

            <label
              htmlFor="contrasena"
              className="font-medium"
            >
              Contraseña
            </label>

            <input
              id="contrasena"
              type="password"
              autoComplete="new-password"
              className={ESTILO_CAMPO}
              {...register("contrasena", {
                required: "Ingrese la contraseña.",
                minLength: {
                  value: 8,
                  message:
                    "La contraseña debe tener al menos 8 caracteres."
                }
              })}
            />

            {errors.contrasena && (

              <p className="text-red-600 text-sm">
                {errors.contrasena.message}
              </p>

            )}

          </div>

          {/* Rol */}

          <div className="flex flex-col gap-1">

            <label
              htmlFor="rol"
              className="font-medium"
            >
              Rol
            </label>

            <select
              id="rol"
              className={ESTILO_CAMPO}
              {...register("rol", {
                required: "Seleccione un rol."
              })}
            >

              {ROLES.map((rol) => (

                <option key={rol} value={rol}>
                  {rol}
                </option>

              ))}

            </select>

          </div>

        </fieldset>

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
            disabled={isSubmitting}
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
            type="submit"
            disabled={isSubmitting}
            className="
              bg-blue-950 text-white
              rounded px-4 py-2
              cursor-pointer
              disabled:opacity-50
            "
          >

            {isSubmitting
              ? "Creando usuario..."
              : "Crear usuario"}

          </button>

        </div>

      </form>

    </Modal>

  );

}
