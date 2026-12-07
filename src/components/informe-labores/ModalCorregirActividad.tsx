
import Modal from "../Modal";
import FormularioDinamico from "./FormularioDinamico";

import type { FilaActividad } from "../../types/informe-labores/formulario";

type ModalCorregirActividadProps = {
  tabla: string;
  actividad: FilaActividad;
  onCerrar: () => void;
  onExito: () => void;
};

export default function ModalCorregirActividad({
  tabla,
  actividad,
  onCerrar,
  onExito
}: ModalCorregirActividadProps) {

  return (

    <Modal
      titulo="Corregir actividad"
      ancho="mediano"
      onCerrar={onCerrar}
    >

      <div className="flex flex-col gap-4">

        <p className="text-gray-600">
          Modifique los campos correspondientes
          y guarde los cambios realizados.
        </p>

        <FormularioDinamico
          key={`${tabla}-${actividad.id}`}
          tabla={tabla}
          modo="edicion"
          idActividad={actividad.id}
          datosIniciales={actividad}
          onExito={onExito}
        />

        <div className="
          border-t border-gray-200
          pt-4
          flex justify-end
        ">

          <button
            type="button"
            onClick={onCerrar}
            className="
              border border-gray-300
              rounded
              px-4 py-2
              cursor-pointer
              hover:bg-gray-100
            "
          >
            Cancelar
          </button>

        </div>

      </div>

    </Modal>

  );

}
