
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import ModalCorregirActividad from "./ModalCorregirActividad";

import ModalEliminarActividad from "./ModalEliminarActividad";

import type { FilaActividad } from "../../types/informe-labores/formulario";

type Rol = "profesor" | "direccion";

type Fila = FilaActividad;

type ResultadoConsulta = {
  columnas: string[];
  filas: Fila[];
};

type ConsultaActividadesProps = {
  tabla: string;
  nombreProfesor: string;
  rol: Rol;
};

type TablaActividadesProps = {
  datos: ResultadoConsulta;
  rol: Rol;
  onAccion: (fila: Fila) => void;
};

type Filtros = Record<string, string>;


// COMPONENTE DE CONSULTA


export default function ConsultaActividades({
  tabla,
  nombreProfesor,
  rol
}: ConsultaActividadesProps) {

  const [datos, setDatos] =
    useState<ResultadoConsulta | null>(null);

  const [cargando, setCargando] =
    useState(true);

  const [mensajeError, setMensajeError] =
    useState("");

  const [mensajeExito, setMensajeExito] =
    useState("");

  // Actividad seleccionada para el modal.
  const [actividadSeleccionada, setActividadSeleccionada] =
    useState<Fila | null>(null);

  // Permite volver a ejecutar la consulta.
  const [versionConsulta, setVersionConsulta] =
    useState(0);

  // Reiniciar el componente al cambiar de actividad o rol.
  useEffect(() => {

    setDatos(null);
    setCargando(true);
    setActividadSeleccionada(null);
    setMensajeExito("");
    setMensajeError("");

  }, [tabla, nombreProfesor, rol]);

  // Consultar actividades.
  useEffect(() => {

    let vigente = true;

    const consultarActividades = async () => {

      setCargando(true);
      setMensajeError("");

      try {

        const parametros = {
          _tabla: tabla,
          _nombre_profesor:
            rol === "direccion"
              ? ""
              : nombreProfesor
        };

        const { data, error } = await supabase.rpc(
          "consultar_actividades",
          parametros
        );

        if (!vigente) return;

        if (error) throw error;

        setDatos(data as ResultadoConsulta);

      } catch (error) {

        if (!vigente) return;

        console.error(
          "Error al consultar actividades:",
          error
        );

        setMensajeError(
          "No fue posible consultar las actividades."
        );

      } finally {

        if (vigente) {
          setCargando(false);
        }

      }

    };

    consultarActividades();

    return () => {
      vigente = false;
    };

  }, [
    tabla,
    nombreProfesor,
    rol,
    versionConsulta
  ]);

  // Abrir el modal correspondiente al rol.
  const abrirModal = (fila: Fila) => {

    setMensajeExito("");
    setActividadSeleccionada(fila);

  };

  // Cerrar el modal.
  const cerrarModal = () => {

    setActividadSeleccionada(null);

  };

  // Ejecutar después de corregir o eliminar.
  const finalizarOperacion = () => {

    cerrarModal();

    setMensajeExito(
      rol === "profesor"
        ? "La actividad se corrigió correctamente."
        : "La actividad se eliminó correctamente."
    );

    setVersionConsulta(
      (anterior) => anterior + 1
    );

  };

  return (
    
    <div className="flex flex-col gap-4 w-full min-w-0">

      {mensajeExito && (

        <p
          role="status"
          className="
            bg-green-50
            border border-green-200
            text-green-700
            rounded
            p-3
          "
        >
          {mensajeExito}
        </p>

      )}

      {mensajeError && (

        <div className="flex flex-col gap-2">

          <p
            role="alert"
            className="text-red-600"
          >
            {mensajeError}
          </p>

          <button
            type="button"
            onClick={() =>
              setVersionConsulta(
                (anterior) => anterior + 1
              )
            }
            className="
              border border-gray-300
              px-3 py-2
              rounded
              w-fit
              cursor-pointer
            "
          >
            Reintentar consulta
          </button>

        </div>

      )}

      {cargando && (
        <p className="text-gray-500">
          {datos
            ? "Actualizando actividades..."
            : "Cargando actividades..."}
        </p>
      )}

      {/* Mantener la tabla montada al actualizar. */}
      {datos && (

        <div
          className={
            cargando || mensajeError
              ? "opacity-60 pointer-events-none"
              : ""
          }
          inert={cargando || Boolean(mensajeError)}
        >

          <TablaActividades
            key={`${tabla}-${rol}-${nombreProfesor}`}
            datos={datos}
            rol={rol}
            onAccion={abrirModal}
          />

        </div>

      )}

      {/* Modal exclusivo de Profesor */}
      {actividadSeleccionada &&
        rol === "profesor" && (

          <ModalCorregirActividad
            tabla={tabla}
            actividad={actividadSeleccionada}
            onCerrar={cerrarModal}
            onExito={finalizarOperacion}
          />

      )}

      {/* Modal exclusivo de Dirección */}
      {actividadSeleccionada &&
        rol === "direccion" && (

          <ModalEliminarActividad
            tabla={tabla}
            actividad={actividadSeleccionada}
            onCerrar={cerrarModal}
            onExito={finalizarOperacion}
          />

      )}

    </div>

  );

}

// FUNCIONES AUXILIARES

function formatearColumna(columna: string): string {
  return columna
    .replaceAll("_", " ")
    .replace(/^./, (letra) => letra.toUpperCase());
}

function formatearValor(valor: unknown): string {
  if (valor === null || valor === undefined) {
    return "—";
  }

  // Formatear arreglos.
  if (Array.isArray(valor)) {
    return valor
      .map((elemento) => formatearValor(elemento))
      .join(", ");
  }

  // Formatear objetos JSONB.
  if (typeof valor === "object") {
    return Object.values(valor)
      .map((elemento) => formatearValor(elemento))
      .join(", ");
  }

  return String(valor);
}

// Permite realizar búsquedas sin distinguir
// mayúsculas, minúsculas ni tildes.
function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}


// COMPONENTE DE TABLA

export function TablaActividades({
  datos,
  rol,
  onAccion
}: TablaActividadesProps) {

  const [filtros, setFiltros] = useState<Filtros>({});
  const [columnaFiltro, setColumnaFiltro] = useState("");

  // Determinar las columnas visibles según el rol.
  const columnasVisibles = datos.columnas.filter(
    (columna) => {
      if (columna === "id") {
        return false;
      }

      if (
        rol === "profesor" &&
        columna === "nombre_profesor"
      ) {
        return false;
      }

      return true;
    }
  );

  // Actualizar el filtro correspondiente a una columna.
  const actualizarFiltro = (
    columna: string,
    valor: string
  ) => {
    setFiltros((anteriores) => ({
      ...anteriores,
      [columna]: valor,
    }));
  };

  // Eliminar un filtro específico.
  const eliminarFiltro = (columna: string) => {
    setFiltros((anteriores) => {
      const nuevosFiltros = { ...anteriores };

      delete nuevosFiltros[columna];

      return nuevosFiltros;
    });
  };

  // Eliminar todos los filtros.
  const limpiarFiltros = () => {
    setFiltros({});
    setColumnaFiltro("");
  };

  // Obtener únicamente los filtros que tienen contenido.
  const filtrosActivos = Object.entries(filtros).filter(
    ([, valor]) => valor.trim() !== ""
  );

  // Aplicar los filtros únicamente para Dirección.
  const filasFiltradas =
    rol === "direccion"
      ? datos.filas.filter((fila) =>
          filtrosActivos.every(([columna, valor]) =>
            normalizarTexto(
              formatearValor(fila[columna])
            ).includes(normalizarTexto(valor))
          )
        )
      : datos.filas;

  return (
    <div className="flex flex-col gap-4 w-full min-w-0">

      {/* Panel de filtros exclusivo de Dirección */}
      {rol === "direccion" && (
        <div className="border border-gray-300 rounded p-4 bg-gray-50 flex flex-col gap-4">

          <h3 className="text-lg font-bold">
            Filtros de búsqueda
          </h3>

          <div className="flex flex-wrap items-end gap-4">

            {/* Selector de columna */}
            <div className="flex flex-col gap-1">

              <label
                htmlFor="columnaFiltro"
                className="font-medium"
              >
                Filtrar por
              </label>

              <select
                id="columnaFiltro"
                value={columnaFiltro}
                onChange={(e) =>
                  setColumnaFiltro(e.target.value)
                }
                className="border border-gray-300 rounded px-3 py-2"
              >
                <option value="">
                  Seleccione una columna
                </option>

                {columnasVisibles.map((columna) => (
                  <option key={columna} value={columna}>
                    {formatearColumna(columna)}
                  </option>
                ))}
              </select>

            </div>

            {/* Valor del filtro */}
            {columnaFiltro && (
              <div className="flex flex-col gap-1">

                <label
                  htmlFor="valorFiltro"
                  className="font-medium"
                >
                  Valor
                </label>

                <input
                  id="valorFiltro"
                  type="text"
                  placeholder={`Buscar por ${formatearColumna(
                    columnaFiltro
                  ).toLowerCase()}`}
                  value={filtros[columnaFiltro] ?? ""}
                  onChange={(e) =>
                    actualizarFiltro(
                      columnaFiltro,
                      e.target.value
                    )
                  }
                  className="border border-gray-300 rounded px-3 py-2"
                />

              </div>
            )}

            <button
              type="button"
              onClick={limpiarFiltros}
              className="bg-blue-950 text-white px-4 py-2 rounded cursor-pointer"
            >
              Limpiar filtros
            </button>

          </div>

          {/* Mostrar filtros activos */}
          {filtrosActivos.length > 0 && (
            <div className="flex flex-wrap gap-2">

              {filtrosActivos.map(([columna, valor]) => (
                <div
                  key={columna}
                  className="flex items-center gap-2 bg-blue-100 text-blue-950 rounded px-3 py-1 text-sm"
                >
                  <span>
                    {formatearColumna(columna)}: {valor}
                  </span>

                  <button
                    type="button"
                    onClick={() => eliminarFiltro(columna)}
                    aria-label={`Eliminar filtro de ${columna}`}
                    className="font-bold cursor-pointer text-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}

            </div>
          )}

        </div>
      )}

      {/* Cantidad de registros */}
      <p className="text-sm text-gray-600">
        Mostrando {filasFiltradas.length} de{" "}
        {datos.filas.length} actividades registradas.
      </p>

      
  {/* Tabla dinámica */}
  <div className="overflow-x-auto w-full">

    <table className="
      w-full
      border-collapse
      border border-gray-300
    ">

      <thead className="bg-blue-950 text-white">

        <tr>

          {columnasVisibles.map((columna) => (

            <th
              key={columna}
              className="
                border border-gray-300
                px-4 py-3
                text-left
              "
            >
              {formatearColumna(columna)}
            </th>

          ))}

          {/* Columna adicional */}
          <th className="
            border border-gray-300
            px-4 py-3
            text-center
          ">
            Acciones
          </th>

        </tr>

      </thead>

      <tbody>

        {filasFiltradas.length === 0 ? (

          <tr>

            <td
              colSpan={columnasVisibles.length + 1}
              className="
                text-center
                px-4 py-6
                text-gray-500
              "
            >

              {datos.filas.length === 0
                ? "No se encontraron actividades registradas."
                : "No se encontraron actividades que coincidan con los filtros."}

            </td>

          </tr>

        ) : (

          filasFiltradas.map((fila) => (

            <tr
              key={fila.id}
              className="
                even:bg-gray-100
                hover:bg-blue-50
              "
            >

              {columnasVisibles.map((columna) => (

                <td
                  key={columna}
                  className="
                    border border-gray-300
                    px-4 py-2
                  "
                >
                  {formatearValor(fila[columna])}
                </td>

              ))}

              {/* Acciones según el rol */}
              <td className="
                border border-gray-300
                px-4 py-2
                text-center
              ">

                {rol === "profesor" && (

                  <button
                    type="button"
                    onClick={() => onAccion(fila)}
                    className="
                      bg-amber-500
                      hover:bg-amber-600
                      text-black
                      px-3 py-2
                      rounded
                      cursor-pointer
                      whitespace-nowrap
                    "
                  >
                    Corregir
                  </button>

                )}

                {rol === "direccion" && (

                  <button
                    type="button"
                    onClick={() => onAccion(fila)}
                    className="
                      bg-red-700
                      hover:bg-red-800
                      text-white
                      px-3 py-2
                      rounded
                      cursor-pointer
                      whitespace-nowrap
                    "
                  >
                    Eliminar
                  </button>

                )}

              </td>

            </tr>

          ))

        )}

      </tbody>

    </table>

  </div>


    </div>
  );
}
