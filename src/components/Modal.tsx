
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

type ModalProps = {
  titulo: string;
  children: ReactNode;
  onCerrar: () => void;
  ancho?: "pequeno" | "mediano" | "grande";
  bloqueado?: boolean;
};

const ANCHOS = {
  pequeno: "max-w-md",
  mediano: "max-w-2xl",
  grande: "max-w-4xl"
};

export default function Modal({
  titulo,
  children,
  onCerrar,
  ancho = "mediano",
  bloqueado = false
}: ModalProps) {

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const tituloId = useId();

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };

  }, []);

  return (

    <dialog
      ref={dialogRef}
      aria-labelledby={tituloId}
      onCancel={(e) => {

        e.preventDefault();

        if (!bloqueado) {
          onCerrar();
        }

      }}
      className={`
        fixed
        inset-0
        m-auto
        w-[calc(100%-2rem)]
        ${ANCHOS[ancho]}
        max-h-[90vh]
        rounded-lg
        border-0
        p-0
        shadow-xl
        backdrop:bg-black/50
      `}
    >

      <div className="flex flex-col max-h-[90vh]">

        {/* Encabezado */}
        <div className="
          flex items-center justify-between
          bg-blue-950 text-white
          px-6 py-4
          shrink-0
        ">

          <h2
            id={tituloId}
            className="text-xl font-bold"
          >
            {titulo}
          </h2>

          <button
            type="button"
            aria-label="Cerrar modal"
            disabled={bloqueado}
            onClick={onCerrar}
            className="
              text-2xl
              cursor-pointer
              hover:text-gray-300
              disabled:opacity-50
            "
          >
            ×
          </button>

        </div>

        {/* Contenido */}
        <div className="
          p-6
          overflow-y-auto
          min-h-0
        ">
          {children}
        </div>

      </div>

    </dialog>

  );

}
