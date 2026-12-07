
import ExcelJS from "exceljs";

import { supabase } from "../../lib/supabaseClient";
import { ACTIVIDADES } from "./actividades";

type ResultadoConsulta = {
  columnas: string[];
  filas: Record<string, unknown>[];
};

type ProgresoInforme = {
  completadas: number;
  total: number;
  actividad: string;
};

type OpcionesInforme = {
  onProgreso?: (progreso: ProgresoInforme) => void;
};


function formatearEncabezado(columna: string): string {

  const etiquetas: Record<string, string> = {
    nombre_profesor: "Nombre del profesor",
    codigo: "Código",
    codigo_VIE: "Código VIE",
    codigo_FUNDATEC: "Código FUNDATEC",
    nombre_actividad: "Nombre de la actividad",
    nombre_curso: "Nombre del curso",
    nombre_estudiante: "Nombre del estudiante",
    nombre_capacitacion: "Nombre de la capacitación",
    nombre_premio: "Nombre del premio o reconocimiento",
    inicio: "Fecha de inicio",
    fin: "Fecha de finalización",
    fecha_inicio: "Semestre de inicio",
    titulo_TFG: "Título del TFG",
    titulo_participacion: "Título de la participación",
    tipo_participacion: "Tipo de participación",
    participacion_estudiantil: "Participación estudiantil",
    descripcion: "Descripción",
    documentacion: "Documentación",
    otra_informacion: "Otra información",
    informacion: "Información",
    duracion: "Duración",
    numero_inicial: "Número inicial de estudiantes",
    numero_final: "Número final de estudiantes",
    porcentaje_aprobados: "Porcentaje de aprobados (%)",
    nota_promedio: "Nota promedio",
    nota_inferior: "Nota inferior",
    nota_superior: "Nota superior",
    presupuesto_anual: "Presupuesto anual",
    RJ: "RJ",
    IN: "IN"
  };

  return etiquetas[columna] ??
    columna
      .replaceAll("_", " ")
      .replace(/^./, (letra) => letra.toUpperCase());

}

function formatearJSON(valor: unknown): string {

  if (valor === null || valor === undefined) {
    return "";
  }

  if (Array.isArray(valor)) {

    return valor
      .map((elemento) => formatearJSON(elemento))
      .join("\n");

  }

  if (typeof valor === "object") {

    const entradas = Object.entries(valor);

    // Objetos que únicamente contienen una lista.
    if (
      entradas.length === 1 &&
      Array.isArray(entradas[0][1])
    ) {

      return formatearJSON(entradas[0][1]);

    }

    // Objetos con varias propiedades.
    return entradas
      .map(([clave, contenido]) => {

        const etiqueta =
          formatearEncabezado(clave);

        return `${etiqueta}: ${formatearJSON(contenido)}`;

      })
      .join("\n");

  }

  return String(valor);

}


function convertirValorExcel(
  columna: string,
  valor: unknown
): ExcelJS.CellValue {

  if (valor === null || valor === undefined) {
    return null;
  }

  // Conservar los valores numéricos.
  if (typeof valor === "number") {
    return valor;
  }

  // Conservar los valores booleanos.
  if (typeof valor === "boolean") {
    return valor;
  }

  // Convertir los campos JSONB.
  if (typeof valor === "object") {
    return formatearJSON(valor);
  }

  // Convertir las fechas de PostgreSQL.
  const columnasFecha = [
    "fecha",
    "inicio",
    "fin"
  ];

  if (
    columnasFecha.includes(columna) &&
    typeof valor === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(valor)
  ) {

    const [anio, mes, dia] =
      valor.split("-").map(Number);

    return new Date(
      Date.UTC(anio, mes - 1, dia)
    );

  }

  return String(valor);

}


function generarHoja(
  workbook: ExcelJS.Workbook,
  nombreHoja: string,
  titulo: string,
  datos: ResultadoConsulta
): void {

  const columnas = datos.columnas.filter(
    (columna) => columna !== "id"
  );

  if (columnas.length === 0) {
    throw new Error(
      `No se encontraron columnas para ${nombreHoja}.`
    );
  }

  const hoja = workbook.addWorksheet(nombreHoja, {
    views: [
      {
        state: "frozen",
        ySplit: 4,
        showGridLines: false
      }
    ]
  });

  const cantidadColumnas = columnas.length;

  // FILA 1: Título institucional.

  hoja.mergeCells(1, 1, 1, cantidadColumnas);

  const tituloInstitucional = hoja.getCell("A1");

  tituloInstitucional.value =
    "ESCUELA DE AGRONOMÍA - INFORME DE LABORES";

  tituloInstitucional.font = {
    name: "Calibri",
    size: 14,
    bold: true,
    color: { argb: "FFFFFFFF" }
  };

  tituloInstitucional.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF17365D" }
  };

  tituloInstitucional.alignment = {
    horizontal: "center",
    vertical: "middle",
    wrapText: true
  };

  hoja.getRow(1).height = 32;

  // FILA 2: Título de la actividad.

  hoja.mergeCells(2, 1, 2, cantidadColumnas);

  const tituloActividad = hoja.getCell("A2");

  tituloActividad.value = titulo;

  tituloActividad.font = {
    name: "Calibri",
    size: 12,
    bold: true,
    color: { argb: "FFFFFFFF" }
  };

  tituloActividad.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF305496" }
  };

  tituloActividad.alignment = {
    horizontal: "center",
    vertical: "middle",
    wrapText: true
  };

  hoja.getRow(2).height = 32;

  // FILA 3: Cantidad de actividades.

  hoja.mergeCells(3, 1, 3, cantidadColumnas);

  hoja.getCell("A3").value =
    `Total de actividades registradas: ${datos.filas.length}`;

  hoja.getCell("A3").font = {
    italic: true,
    size: 11,
    color: { argb: "FF555555" }
  };

  hoja.getRow(3).height = 22;

  // FILA 4: Encabezados de las columnas.

  const encabezados = hoja.getRow(4);

  encabezados.values =
    columnas.map(formatearEncabezado);

  encabezados.height = 42;

  encabezados.eachCell((celda) => {

    celda.font = {
      name: "Calibri",
      bold: true,
      size: 11,
      color: { argb: "FF17365D" }
    };

    celda.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFDCE6F1" }
    };

    celda.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true
    };

    celda.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" }
    };

  });

  // FILA 5 EN ADELANTE: Registros.

  datos.filas.forEach((actividad, indice) => {

    const valores = columnas.map(
      (columna) => convertirValorExcel(
        columna,
        actividad[columna]
      )
    );

    const fila = hoja.addRow(valores);

    fila.height = 24;

    columnas.forEach((columna, indiceColumna) => {

      const celda = fila.getCell(indiceColumna + 1);

      celda.font = {
        name: "Calibri",
        size: 11
      };

      celda.alignment = {
        vertical: "top",
        wrapText: true
      };

      celda.border = {
        top: {
          style: "thin",
          color: { argb: "FFD9D9D9" }
        },
        left: {
          style: "thin",
          color: { argb: "FFD9D9D9" }
        },
        bottom: {
          style: "thin",
          color: { argb: "FFD9D9D9" }
        },
        right: {
          style: "thin",
          color: { argb: "FFD9D9D9" }
        }
      };

      // Colores alternados entre filas.
      if (indice % 2 === 1) {

        celda.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF2F6FC" }
        };

      }

      // Formato de fechas.
      if (celda.value instanceof Date) {

        celda.numFmt = "dd/mm/yyyy";

        celda.alignment = {
          horizontal: "center",
          vertical: "top"
        };

      }

      // Formato de valores numéricos.
      if (typeof celda.value === "number") {

        celda.numFmt = "#,##0.##";

        celda.alignment = {
          horizontal: "right",
          vertical: "top"
        };

      }

      // Formato del porcentaje almacenado de 0 a 100.
      if (columna === "porcentaje_aprobados") {

        celda.numFmt = '0.00"%"';

      }

      // Formato de presupuesto.
      if (columna === "presupuesto_anual") {

        celda.numFmt = "#,##0.00";

      }

    });

  });

  // Ajustar el ancho de las columnas.

  columnas.forEach((columna, indice) => {

    const columnaExcel =
      hoja.getColumn(indice + 1);

    let anchoMaximo =
      formatearEncabezado(columna).length;

    datos.filas.forEach((fila) => {

      const valor = convertirValorExcel(
        columna,
        fila[columna]
      );

      const texto =
        valor instanceof Date
          ? "00/00/0000"
          : String(valor ?? "");

      const longitud = Math.max(
        ...texto
          .split("\n")
          .map((linea) => linea.length)
      );

      anchoMaximo = Math.max(
        anchoMaximo,
        longitud
      );

    });

    columnaExcel.width = Math.min(
      Math.max(anchoMaximo + 3, 15),
      55
    );

  });

  // Ajustar la altura según el contenido.

  for (
    let numeroFila = 5;
    numeroFila <= hoja.rowCount;
    numeroFila++
  ) {

    const fila = hoja.getRow(numeroFila);

    let cantidadLineas = 1;

    fila.eachCell((celda, numeroColumna) => {

      const ancho =
        hoja.getColumn(numeroColumna).width ?? 20;

      const texto =
        celda.value instanceof Date
          ? "00/00/0000"
          : String(celda.value ?? "");

      const lineas = texto
        .split("\n")
        .reduce(
          (total, linea) =>
            total + Math.max(
              1,
              Math.ceil(
                linea.length / Math.max(ancho - 2, 1)
              )
            ),
          0
        );

      cantidadLineas = Math.max(
        cantidadLineas,
        lineas
      );

    });

    fila.height = Math.min(
      Math.max(cantidadLineas * 16 + 8, 24),
      409
    );

  }

  // Filtros propios de Excel.

  hoja.autoFilter = {
    from: {
      row: 4,
      column: 1
    },
    to: {
      row: Math.max(4, hoja.rowCount),
      column: cantidadColumnas
    }
  };

  // Configuración de impresión.

  hoja.pageSetup = {
    paperSize: 9,
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    printTitlesRow: "1:4"
  };

}


export async function generarInformeExcel(
  opciones: OpcionesInforme = {}
): Promise<void> {

  const { onProgreso } = opciones;

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Escuela de Agronomía";
  workbook.created = new Date();

  workbook.title = "Informe de labores";

  const actividades = Object.values(ACTIVIDADES);

  const total = actividades.length;

  for (
    let indice = 0;
    indice < total;
    indice++
  ) {

    const actividad = actividades[indice];

    // Notificar el progreso.
    onProgreso?.({
      completadas: indice,
      total,
      actividad: actividad.nombre
    });

    // Consultar todas las actividades de esta tabla.
    const { data, error } = await supabase.rpc(
      "consultar_actividades",
      {
        _tabla: actividad.tabla,
        _nombre_profesor: ""
      }
    );

    if (error) {

      throw new Error(
        `No fue posible consultar ${actividad.nombre}: ${error.message}`
      );

    }

    const datos =
      data as ResultadoConsulta;

    if (
      !datos ||
      !Array.isArray(datos.columnas) ||
      !Array.isArray(datos.filas)
    ) {

      throw new Error(
        `La información de ${actividad.nombre} no es válida.`
      );

    }

    // Generar la hoja correspondiente.
    generarHoja(
      workbook,
      actividad.nombreHoja,
      actividad.tituloInforme,
      datos
    );

    onProgreso?.({
      completadas: indice + 1,
      total,
      actividad: actividad.nombre
    });

  }

  // Generar el archivo XLSX en memoria.
  const buffer =
    await workbook.xlsx.writeBuffer();

  // Crear un archivo descargable.
  const blob = new Blob(
    [new Uint8Array(buffer)],
    {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }
  );

  const fecha = new Date();

  const anio = fecha.getFullYear();

  const mes = String(
    fecha.getMonth() + 1
  ).padStart(2, "0");

  const dia = String(
    fecha.getDate()
  ).padStart(2, "0");

  const nombreArchivo =
    `Informe_de_labores_${anio}-${mes}-${dia}.xlsx`;

  // Descargar el archivo.
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement("a");

  enlace.href = url;
  enlace.download = nombreArchivo;

  document.body.appendChild(enlace);

  enlace.click();

  enlace.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

}
