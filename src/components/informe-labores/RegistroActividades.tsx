import { useEffect, useState } from 'react';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';
import { supabase } from '../../lib/supabaseClient';


export const ACTIVIDADES = {
  extension: {
    nombre: "Extensión",
    tabla: "actividades_de_extension",
  },
  investigacion: {
    nombre: "Investigación",
    tabla: "actividades_de_investigacion",
  },
  vinculacion: {
    nombre: "Vinculación",
    tabla: "actividades_de_vinculacion",
  },
  publicaciones: {
    nombre: "Publicaciones y otras obras",
    tabla: "publicaciones_y_otras_obras",
  },
  docencia_cursos: {
    nombre: "Docencia - Cursos",
    tabla: "docencia_cursos",
  },
  docencia_tfg: {
    nombre: "Docencia - TFG",
    tabla: "docencia_TFG",
  },
  docencia_actividades_especiales: {
    nombre: "Docencia - Actividades especiales",
    tabla: "docencia_actividades_especiales",
  },
  docencia_giras: {
    nombre: "Docencia - Giras",
    tabla: "docencia_giras",
  },
  docencia_recursos_tecnologicos: {
    nombre: "Docencia - Recursos tecnológicos",
    tabla: "docencia_recursos_tecnologicos",
  },
  academico_administrativas: {
    nombre: "Actividades académico-administrativas",
    tabla: "actividades_academico-administrativas",
  },
  capacitacion: {
    nombre: "Capacitación",
    tabla: "actividades_de_capacitacion",
  },
  internacionalizacion: {
    nombre: "Actividades de Internacionalización",
    tabla: "actividades_de_internacionalizacion",
  },
  premios_reconocimientos: {
    nombre: "Premios o reconocimientos",
    tabla: "premios_o_reconocimientos",
  },
  labores_especiales: {
    nombre: "Labores especiales",
    tabla: "labores_especiales",
  },
};

interface PerfilUsuario {
  nombre?: string | null;
  rol?: string | null
}

const limpiarTextos = (lista: unknown): string[] =>
      Array.isArray(lista)
        ? lista
            .filter((item): item is string => typeof item === 'string')
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

const VALOR_OTRO = "__otro__";


function NombreProfesor() {
  const [profesores, setProfesores] = useState<string[]>([]);
  //const [profesorSesion, setProfesorSesion] = useState<string>('');
  const [cargandoProfesor, setCargandoProfesor] = useState<boolean>(true);

  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ExtensionForm>();

  useEffect(() => {
    async function cargarProfesorActual() {
      try {
        setCargandoProfesor(true);

        const [resProfesores, resAuth] = await Promise.all([
          supabase.rpc('obtener_profesores'),
          supabase.auth.getUser(),
        ]);

        if (resProfesores.error) {
          console.error(resProfesores.error.message);
        }

        const listaProfesores = limpiarTextos(resProfesores.data);

        let nombreAutoseleccionado = '';
        const usuario = resAuth.data?.user;

        if (!resAuth.error && usuario) {
          const { data: perfilesData, error: perfilError } =
            await supabase.rpc('obtener_info_perfil', {
              _id_usuario: usuario.id,
            });

          if (!perfilError) {
            const perfil: PerfilUsuario | undefined =
              Array.isArray(perfilesData)
                ? perfilesData[0]
                : perfilesData;

            const rolNormalizado = perfil?.rol?.trim().toLowerCase();
            const nombrePerfil = perfil?.nombre?.trim() || '';

            if (rolNormalizado === 'profesor' && nombrePerfil) {
              nombreAutoseleccionado = nombrePerfil;

              if (!listaProfesores.includes(nombrePerfil)) {
                listaProfesores.unshift(nombrePerfil);
              }
            }
          }
        }

        setProfesores(listaProfesores);

        if (nombreAutoseleccionado) {
          setValue('nombreProfesor', nombreAutoseleccionado);
        }
      } catch (err) {
        console.error('Error cargando profesor:', err);
      } finally {
        setCargandoProfesor(false);
      }
    }

    cargarProfesorActual();
  }, [setValue]);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="nombreProfesor" className="font-medium">
        Nombre profesor
      </label>

      <select
        id="nombreProfesor"
        disabled={cargandoProfesor}
        className="border border-gray-300 rounded px-3 py-2 bg-white"
        {...register('nombreProfesor', {
          required: 'Selecciona un profesor',
        })}
      >
        <option value="">
          {cargandoProfesor
            ? 'Cargando profesores...'
            : 'Selecciona un profesor'}
        </option>

        {profesores.map((nombre) => (
          <option key={nombre} value={nombre}>
            {nombre}
          </option>
        ))}
      </select>

      {errors.nombreProfesor && (
        <span className="text-red-600 text-sm">
          {errors.nombreProfesor.message}
        </span>
      )}
    </div>
  );
}

type ExtensionForm = {
  nombreProfesor: string;
  tipoActividad: string;
  tipoActividadOtro?: string;
  nombreActividad: string;
  tituloParticipacion: string;
  tituloParticipacionOtro?: string;
  fecha: string;
  lugar: string;
  tipoParticipacion: string;
  tipoParticipacionOtro?: string;
  organizadores: string;
  otraInfo: string;
};

export function Extension() {
    const OTRO = 'otro';
    const [tiposActividad, setTiposActividad] = useState<string[]>([]);
    const [titulosParticipacion, setTitulosParticipacion] = useState<string[]>([]);
    const [tiposParticipacion, setTiposParticipacion] = useState<string[]>([]);
    const [cargandoCatalogos, setCargandoCatalogos] = useState<boolean>(true);
    const [mensajeEstado, setMensajeEstado] = useState<{
        tipo: 'exito' | 'error';
        texto: string;
    } | null>(null);

    const methods = useForm<ExtensionForm>({
    defaultValues: {
        nombreProfesor: '',
        tipoActividad: '',
        nombreActividad: '',
        tituloParticipacion: '',
        fecha: '',
        lugar: '',
        tipoParticipacion: '',
        organizadores: '',
        otraInfo: '',
    },
    });
    const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    } = methods;

    useEffect(() => {
    let activo = true;

    async function cargarDatosIniciales() {

        setCargandoCatalogos(true);

        try {

        const [
            resTiposActividad,
            resTitulosParticipacion,
            resTiposParticipacion,
        ] = await Promise.all([
            supabase.rpc('obtener_atributos_extension', {
            _opcion: 'tipo_actividad',
            }),
            supabase.rpc('obtener_atributos_extension', {
            _opcion: 'titulo_participacion',
            }),
            supabase.rpc('obtener_atributos_extension', {
            _opcion: 'tipo_participacion',
            }),
        ]);

        if (!activo) return;

        setTiposActividad(resTiposActividad.data ?? []);
        setTitulosParticipacion(resTitulosParticipacion.data ?? []);
        setTiposParticipacion(resTiposParticipacion.data ?? []);

        } catch (err) {
        console.error('Error cargando catálogos:', err);

        } finally {

        if (activo) {
            setCargandoCatalogos(false);
        }
        }
    }

    cargarDatosIniciales();

    return () => {
        activo = false;
    };
    }, []);

    const onSubmit = async (data: ExtensionForm) => {
    const {
        tipoActividadOtro,
        tituloParticipacionOtro,
        tipoParticipacionOtro,
        ...datosBase
    } = data;

    const datosEnvio = {
        ...datosBase,

        tipoActividad:
        data.tipoActividad === OTRO
            ? tipoActividadOtro?.trim() ?? ""
            : data.tipoActividad,

        tituloParticipacion:
        data.tituloParticipacion === OTRO
            ? tituloParticipacionOtro?.trim() ?? ""
            : data.tituloParticipacion,

        tipoParticipacion:
        data.tipoParticipacion === OTRO
            ? tipoParticipacionOtro?.trim() ?? ""
            : data.tipoParticipacion,
    };

    const { data: resultado, error } = await supabase.rpc(
        "insertar_actividad_extension",
        {
        _nombre_profesor: datosEnvio.nombreProfesor,
        _tipo_actividad: datosEnvio.tipoActividad,
        _nombre_actividad: datosEnvio.nombreActividad,
        _titulo_participacion: datosEnvio.tituloParticipacion,
        _fecha: datosEnvio.fecha,
        _lugar: datosEnvio.lugar,
        _tipo_participacion: datosEnvio.tipoParticipacion,
        _organizadores: datosEnvio.organizadores,
        _otra_informacion: datosEnvio.otraInfo ? datosEnvio.otraInfo : '',
        }
    );

    if (error) {
        console.error('Error al insertar actividad de extensión:', error);
        setMensajeEstado({
            tipo: 'error',
            texto: `No se pudo registrar la actividad: ${error.message}`,
        });
        return;
        }

        console.log('Actividad registrada:', resultado);
        setMensajeEstado({
        tipo: 'exito',
        texto: 'Actividad de extensión registrada correctamente.',
        });
    };

    return (
        <FormProvider {...methods}>
        <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
        >
        <NombreProfesor/>
        <div className="flex flex-col gap-1">
    <label htmlFor="tipoActividad" className="font-medium">
        Tipo de actividad
    </label>

    <select
        id="tipoActividad"
        disabled={cargandoCatalogos}
        className="border border-gray-300 rounded px-3 py-2 bg-white"
        {...register("tipoActividad", {
        required: "Este campo es obligatorio",
        })}
    >
        <option value="">
        {cargandoCatalogos
            ? "Cargando opciones..."
            : "Selecciona un tipo de actividad"}
        </option>

        {tiposActividad.map((item) => (
        <option key={item} value={item}>
            {item}
        </option>
        ))}

        <option value={OTRO}>Otro</option>
    </select>

    {watch("tipoActividad") === OTRO && (
        <input
        type="text"
        placeholder="Especifique el tipo de actividad"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("tipoActividadOtro", {
            required: "Debe especificar el tipo de actividad",
        })}
        />
    )}

    {errors.tipoActividad && (
        <span className="text-red-600 text-sm">
        {errors.tipoActividad.message}
        </span>
    )}

    {errors.tipoActividadOtro && (
        <span className="text-red-600 text-sm">
        {errors.tipoActividadOtro.message}
        </span>
    )}
    </div>

        <div className="flex flex-col gap-1">
            <label htmlFor="nombreActividad" className="font-medium">
            Nombre de la actividad
            </label>
            <input
            id="nombreActividad"
            type="text"
            className="border border-gray-300 rounded px-3 py-2"
            {...register('nombreActividad', {
                required: 'Este campo es obligatorio',
            })}
            />
            {errors.nombreActividad && (
            <span className="text-red-600 text-sm">
                {errors.nombreActividad.message}
            </span>
            )}
        </div>

        <div className="flex flex-col gap-1">
    <label htmlFor="tituloParticipacion" className="font-medium">
        Título de la participación
    </label>

    <select
        id="tituloParticipacion"
        disabled={cargandoCatalogos}
        className="border border-gray-300 rounded px-3 py-2 bg-white"
        {...register("tituloParticipacion", {
        required: "Este campo es obligatorio",
        })}
    >
        <option value="">
        {cargandoCatalogos
            ? "Cargando opciones..."
            : "Selecciona un título de participación"}
        </option>

        {titulosParticipacion.map((item) => (
        <option key={item} value={item}>
            {item}
        </option>
        ))}

        <option value={OTRO}>Otro</option>
    </select>

    {watch("tituloParticipacion") === OTRO && (
        <input
        type="text"
        placeholder="Especifique el título de participación"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("tituloParticipacionOtro", {
            required: "Debe especificar el título de participación",
        })}
        />
    )}

    {errors.tituloParticipacion && (
        <span className="text-red-600 text-sm">
        {errors.tituloParticipacion.message}
        </span>
    )}

    {errors.tituloParticipacionOtro && (
        <span className="text-red-600 text-sm">
        {errors.tituloParticipacionOtro.message}
        </span>
    )}
    </div>

        <div className="flex flex-col gap-1">
            <label htmlFor="fecha" className="font-medium">
            Fecha
            </label>
            <input
            id="fecha"
            type="date"
            className="border border-gray-300 rounded px-3 py-2"
            {...register('fecha', { required: 'La fecha es obligatoria' })}
            />
            {errors.fecha && (
            <span className="text-red-600 text-sm">{errors.fecha.message}</span>
            )}
        </div>

        <div className="flex flex-col gap-1">
            <label htmlFor="lugar" className="font-medium">
            Lugar
            </label>
            <input
            id="lugar"
            type="text"
            className="border border-gray-300 rounded px-3 py-2"
            {...register('lugar', { required: 'Este campo es obligatorio' })}
            />
            {errors.lugar && (
            <span className="text-red-600 text-sm">{errors.lugar.message}</span>
            )}
        </div>

        <div className="flex flex-col gap-1">
    <label htmlFor="tipoParticipacion" className="font-medium">
        Tipo de participación
    </label>

    <select
        id="tipoParticipacion"
        disabled={cargandoCatalogos}
        className="border border-gray-300 rounded px-3 py-2 bg-white"
        {...register("tipoParticipacion", {
        required: "Este campo es obligatorio",
        })}
    >
        <option value="">
        {cargandoCatalogos
            ? "Cargando opciones..."
            : "Selecciona un tipo de participación"}
        </option>

        {tiposParticipacion.map((item) => (
        <option key={item} value={item}>
            {item}
        </option>
        ))}

        <option value={OTRO}>Otro</option>
    </select>

    {watch("tipoParticipacion") === OTRO && (
        <input
        type="text"
        placeholder="Especifique el tipo de participación"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("tipoParticipacionOtro", {
            required: "Debe especificar el tipo de participación",
        })}
        />
    )}

    {errors.tipoParticipacion && (
        <span className="text-red-600 text-sm">
        {errors.tipoParticipacion.message}
        </span>
    )}

    {errors.tipoParticipacionOtro && (
        <span className="text-red-600 text-sm">
        {errors.tipoParticipacionOtro.message}
        </span>
    )}
    </div>

        <div className="flex flex-col gap-1">
            <label htmlFor="organizadores" className="font-medium">
            Organizador(es)
            </label>
            <input
            id="organizadores"
            type="text"
            className="border border-gray-300 rounded px-3 py-2"
            {...register('organizadores', {
                required: 'Este campo es obligatorio',
            })}
            />
            {errors.organizadores && (
            <span className="text-red-600 text-sm">
                {errors.organizadores.message}
            </span>
            )}
        </div>

        <div className="flex flex-col gap-1">
            <label htmlFor="otraInfo" className="font-medium">
            Otra información
            </label>
            <input
            id="otraInfo"
            type="text"
            className="border border-gray-300 rounded px-3 py-2"
            {...register('otraInfo')}
            />
        </div>

        {mensajeEstado && (
            <p
            className={`text-sm font-medium ${
                mensajeEstado.tipo === 'exito' ? 'text-green-700' : 'text-red-600'
            }`}
            >
            {mensajeEstado.texto}
            </p>
        )}

        <button
            type="submit"
            disabled={isSubmitting || cargandoCatalogos}
            className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
            {isSubmitting ? 'Registrando...' : 'Registrar'}
        </button>
        </form>
        </FormProvider>
    );
    }

    
type InvestigacionForm = {
nombreProfesor: string;
nombreActividad: string;
codigoVIE: string;
inicio: string;
fin: string;
tiempo: string;
modalidad: string;
modalidadOtra: string;
documentacion: string;
resultados: string;
otraInfo: string;
nombreEstudiante: string;
modalidadEstudiante: string;
}

export function Investigacion() {
const OTRO = 'otro';
const methods = useForm<InvestigacionForm>({
defaultValues: {
    nombreProfesor: "",
    nombreActividad: "",
    codigoVIE: "",
    inicio: "",
    fin: "",
    tiempo: "",
    modalidad: "",
    modalidadOtra: "",
    documentacion: "",
    resultados: "",
    otraInfo: "",
    nombreEstudiante: "",
    modalidadEstudiante: "",
},
});

const {
register,
handleSubmit,
watch,
reset,
formState: { errors, isSubmitting },
} = methods;

const [modalidades, setModalidades] = useState<string[]>([]);
const [cargandoCatalogos, setCargandoCatalogos] = useState(true);

const [mensajeEstado, setMensajeEstado] = useState<{
tipo: "exito" | "error";
texto: string;
} | null>(null);

const modalidadSeleccionada = watch("modalidad");

// Cargar las modalidades desde Supabase
useEffect(() => {
let activo = true;

const cargarModalidades = async () => {
    try {
    const { data, error } = await supabase.rpc(
        "obtener_modalidad_investigacion"
    );

    if (error) throw error;

    if (activo) {
        setModalidades(
        (data ?? []).filter(
            (item): item is string => typeof item === "string"
        )
        );
    }
    } catch (error) {
    console.error("Error al cargar modalidades:", error);

    if (activo) {
        setMensajeEstado({
        tipo: "error",
        texto: "No fue posible cargar las modalidades de investigación.",
        });
    }
    } finally {
    if (activo) setCargandoCatalogos(false);
    }
};

cargarModalidades();

return () => {
    activo = false;
};
}, []);

// Registrar actividad
const onSubmit = async (data: InvestigacionForm) => {
setMensajeEstado(null);

try {
    // Sustituir "Otra" por el texto escrito por el usuario
    const modalidadFinal =
    data.modalidad === OTRO
        ? data.modalidadOtra.trim()
        : data.modalidad;

    // Construir el JSON de participación estudiantil
    const participacionEstudiantil = {
    estudiante: data.nombreEstudiante.trim(),
    modalidad: data.modalidadEstudiante.trim(),
    };

    const { error } = await supabase.rpc(
    "insertar_actividad_investigacion",
    {
        _nombre_profesor: data.nombreProfesor,
        _nombre_actividad: data.nombreActividad,
        _codigo_vie: data.codigoVIE,
        _inicio: data.inicio,
        _fin: data.fin,
        _tiempo: data.tiempo,
        _modalidad: modalidadFinal,
        _documentacion: data.documentacion,
        _resultados: data.resultados,
        _otra_informacion: data.otraInfo,
        _participacion_estudiantil: participacionEstudiantil,
    }
    );

    if (error) throw error;

    setMensajeEstado({
    tipo: "exito",
    texto: "La actividad de investigación se registró correctamente.",
    });

    // Limpiar el formulario conservando el profesor seleccionado
    reset({
    nombreProfesor: data.nombreProfesor,
    nombreActividad: "",
    codigoVIE: "",
    inicio: "",
    fin: "",
    tiempo: "",
    modalidad: "",
    modalidadOtra: "",
    documentacion: "",
    resultados: "",
    otraInfo: "",
    nombreEstudiante: "",
    modalidadEstudiante: "",
    });
} catch (error) {
    console.error("Error al registrar investigación:", error);

    setMensajeEstado({
    tipo: "error",
    texto: "Ocurrió un error al registrar la actividad.",
    });
}
};

return (
<FormProvider {...methods}>
    <form
    onSubmit={handleSubmit(onSubmit)}
    className="flex flex-col gap-4 max-w-xl"
    >
    <NombreProfesor />

    {/* Nombre de la actividad */}
    <div className="flex flex-col gap-1">
        <label htmlFor="nombreActividad" className="font-medium">
        Nombre de la actividad
        </label>

        <input
        id="nombreActividad"
        type="text"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("nombreActividad", {
            required: "Este campo es obligatorio",
        })}
        />

        {errors.nombreActividad && (
        <span className="text-red-600 text-sm">
            {errors.nombreActividad.message}
        </span>
        )}
    </div>

    {/* Código VIE */}
    <div className="flex flex-col gap-1">
        <label htmlFor="codigoVIE" className="font-medium">
        Código VIE
        </label>

        <input
        id="codigoVIE"
        type="text"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("codigoVIE", {
            required: "Este campo es obligatorio",
        })}
        />

        {errors.codigoVIE && (
        <span className="text-red-600 text-sm">
            {errors.codigoVIE.message}
        </span>
        )}
    </div>

    {/* Inicio */}
    <div className="flex flex-col gap-1">
        <label htmlFor="inicio" className="font-medium">
        Fecha de inicio
        </label>

        <input
        id="inicio"
        type="date"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("inicio", {
            required: "La fecha de inicio es obligatoria",
        })}
        />

        {errors.inicio && (
        <span className="text-red-600 text-sm">
            {errors.inicio.message}
        </span>
        )}
    </div>

    {/* Fin */}
    <div className="flex flex-col gap-1">
        <label htmlFor="fin" className="font-medium">
        Fecha de finalización
        </label>

        <input
        id="fin"
        type="date"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("fin", {
            required: "La fecha de finalización es obligatoria",
            validate: (value, formValues) =>
            !formValues.inicio ||
            value >= formValues.inicio ||
            "La fecha de finalización no puede ser anterior al inicio",
        })}
        />

        {errors.fin && (
        <span className="text-red-600 text-sm">
            {errors.fin.message}
        </span>
        )}
    </div>

    {/* Tiempo */}
    <div className="flex flex-col gap-1">
        <label htmlFor="tiempo" className="font-medium">
        Tiempo
        </label>

        <input
        id="tiempo"
        type="text"
        placeholder="Ej. 12 meses"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("tiempo", {
            required: "Este campo es obligatorio",
        })}
        />

        {errors.tiempo && (
        <span className="text-red-600 text-sm">
            {errors.tiempo.message}
        </span>
        )}
    </div>

    {/* Modalidad de investigación */}
    <div className="flex flex-col gap-1">
        <label htmlFor="modalidad" className="font-medium">
        Modalidad de investigación
        </label>

        <select
        id="modalidad"
        disabled={cargandoCatalogos}
        className="border border-gray-300 rounded px-3 py-2 bg-white"
        {...register("modalidad", {
            required: "Este campo es obligatorio",
        })}
        >
        <option value="">
            {cargandoCatalogos
            ? "Cargando opciones..."
            : "Selecciona una modalidad"}
        </option>

        {modalidades.map((item) => (
            <option key={item} value={item}>
            {item}
            </option>
        ))}

        <option value={OTRO}>Otra</option>
        </select>

        {modalidadSeleccionada === OTRO && (
        <input
            type="text"
            placeholder="Especifique la modalidad"
            className="border border-gray-300 rounded px-3 py-2"
            {...register("modalidadOtra", {
            validate: (value) =>
                modalidadSeleccionada !== OTRO ||
                !!value?.trim() ||
                "Debe especificar la modalidad",
            })}
        />
        )}

        {errors.modalidad && (
        <span className="text-red-600 text-sm">
            {errors.modalidad.message}
        </span>
        )}

        {errors.modalidadOtra && (
        <span className="text-red-600 text-sm">
            {errors.modalidadOtra.message}
        </span>
        )}
    </div>

    {/* Documentación */}
    <div className="flex flex-col gap-1">
        <label htmlFor="documentacion" className="font-medium">
        Documentación
        </label>

        <input
        id="documentacion"
        type="text"
        className="border border-gray-300 rounded px-3 py-2"
        {...register("documentacion")}
        />
    </div>

    {/* Resultados */}
    <div className="flex flex-col gap-1">
        <label htmlFor="resultados" className="font-medium">
        Resultados
        </label>

        <textarea
        id="resultados"
        className="border border-gray-300 rounded px-3 py-2"
        rows={3}
        {...register("resultados")}
        />
    </div>

    {/* Participación estudiantil */}
    <div className="border border-gray-300 rounded p-3 flex flex-col gap-3">
        <h3 className="font-medium">Participación estudiantil</h3>

        <div className="flex flex-col gap-1">
        <label htmlFor="estudiante" className="font-medium">
            Nombre del estudiante
        </label>

        <input
            id="estudiante"
            type="text"
            className="border border-gray-300 rounded px-3 py-2"
            {...register("nombreEstudiante", {
            required: "Debe indicar el nombre del estudiante",
            })}
        />

        {errors.nombreEstudiante && (
            <span className="text-red-600 text-sm">
            {errors.nombreEstudiante.message}
            </span>
        )}
        </div>

        <div className="flex flex-col gap-1">
        <label htmlFor="modalidadEstudiante" className="font-medium">
            Modalidad de participación del estudiante
        </label>

        <input
            id="modalidadEstudiante"
            type="text"
            className="border border-gray-300 rounded px-3 py-2"
            {...register("modalidadEstudiante", {
            required: "Debe indicar la modalidad de participación",
            })}
        />

        {errors.modalidadEstudiante && (
            <span className="text-red-600 text-sm">
            {errors.modalidadEstudiante.message}
            </span>
        )}
        </div>
    </div>

    {/* Otra información */}
    <div className="flex flex-col gap-1">
        <label htmlFor="otraInfo" className="font-medium">
        Otra información
        </label>

        <textarea
        id="otraInfo"
        rows={3}
        className="border border-gray-300 rounded px-3 py-2"
        {...register("otraInfo")}
        />
    </div>

    {/* Mensaje de estado */}
    {mensajeEstado && (
        <p
        className={`text-sm font-medium ${
            mensajeEstado.tipo === "exito"
            ? "text-green-700"
            : "text-red-600"
        }`}
        >
        {mensajeEstado.texto}
        </p>
    )}

    <button
        type="submit"
        disabled={isSubmitting || cargandoCatalogos}
        className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
    >
        {isSubmitting ? "Registrando..." : "Registrar"}
    </button>
    </form>
</FormProvider>
);
}

type VinculacionForm = {
  nombreProfesor: string;
  responsabilidad: string;
  nombreActividad: string;
  codigoFUNDATEC: string;
  presupuestoAnual: number;
  tipoActividad: string;
  estimacionCuantitativa: string;
  zonaInfluencia: string;
}

export function Vinculacion() {
  const methods = useForm<VinculacionForm>({
    defaultValues: {
      nombreProfesor: "",
      responsabilidad: "",
      nombreActividad: "",
      codigoFUNDATEC: "",
      presupuestoAnual: 0,
      tipoActividad: "",
      estimacionCuantitativa: "",
      zonaInfluencia: "",
    },
  });

  const { register, handleSubmit, watch, reset } = methods;

  const [tiposActividad, setTiposActividad] = useState<string[]>([]);
  const [zonasInfluencia, setZonasInfluencia] = useState<string[]>([]);

  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const tipoSeleccionado = watch("tipoActividad");
  const zonaSeleccionada = watch("zonaInfluencia");

  const [tipoOtra, setTipoOtra] = useState("");
  const [zonaOtra, setZonaOtra] = useState("");

  // Cargar las opciones de ambos selects
  useEffect(() => {
    const cargarCatalogos = async () => {
      setCargandoCatalogos(true);

      const [tipos, zonas] = await Promise.all([
        supabase.rpc("obtener_atributos_vinculacion", {
          _opcion: "tipo_actividad",
        }),
        supabase.rpc("obtener_atributos_vinculacion", {
          _opcion: "zona_de_influencia",
        }),
      ]);

      if (tipos.error) {
        console.error("Error cargando tipos de actividad:", tipos.error);
      } else {
        setTiposActividad(tipos.data ?? []);
      }

      if (zonas.error) {
        console.error("Error cargando zonas de influencia:", zonas.error);
      } else {
        setZonasInfluencia(zonas.data ?? []);
      }

      setCargandoCatalogos(false);
    };

    cargarCatalogos();
  }, []);

  // Registrar actividad
  const onSubmit = async (data: VinculacionForm) => {
    setGuardando(true);

    try {
      // Sustituir el valor especial por el texto escrito
      const tipoFinal =
        data.tipoActividad === VALOR_OTRO
          ? tipoOtra.trim()
          : data.tipoActividad;

      const zonaFinal =
        data.zonaInfluencia === VALOR_OTRO
          ? zonaOtra.trim()
          : data.zonaInfluencia;

      if (data.tipoActividad === VALOR_OTRO && !tipoFinal) {
        alert("Debe especificar el tipo de actividad.");
        return;
      }

      if (data.zonaInfluencia === VALOR_OTRO && !zonaFinal) {
        alert("Debe especificar la zona de influencia.");
        return;
      }

      const { error } = await supabase.rpc(
        "insertar_actividad_vinculacion",
        {
          _nombre_profesor: data.nombreProfesor,
          _responsabilidad: data.responsabilidad,
          _nombre_actividad: data.nombreActividad,
          _codigo_fundatec: data.codigoFUNDATEC,
          _presupuesto_anual: data.presupuestoAnual,
          _tipo_actividad: tipoFinal,
          _estimacion_cuantitativa: data.estimacionCuantitativa,
          _zona_de_influencia: zonaFinal,
        }
      );

      if (error) throw error;

      alert("Actividad de vinculación registrada correctamente.");

      reset({
        nombreProfesor: data.nombreProfesor,
        responsabilidad: "",
        nombreActividad: "",
        codigoFUNDATEC: "",
        presupuestoAnual: 0,
        tipoActividad: "",
        estimacionCuantitativa: "",
        zonaInfluencia: "",
      });

      setTipoOtra("");
      setZonaOtra("");

    } catch (error: any) {
      console.error("Error al registrar vinculación:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      alert("Error al registrar la actividad de vinculación.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Nombre del profesor */}
        <NombreProfesor />

        {/* Responsabilidad */}
        <div>
          <label>Responsabilidad</label>
          <input
            type="text"
            {...register("responsabilidad")}
            className="input"
            required
          />
        </div>

        {/* Nombre de la actividad */}
        <div>
          <label>Nombre de la actividad</label>
          <input
            type="text"
            {...register("nombreActividad")}
            className="input"
            required
          />
        </div>

        {/* Código FUNDATEC */}
        <div>
          <label>Código FUNDATEC</label>
          <input
            type="text"
            {...register("codigoFUNDATEC")}
            className="input"
            required
          />
        </div>

        {/* Presupuesto anual */}
        <div>
          <label>Presupuesto anual</label>
          <input
            type="number"
            min="0"
            step="1"
            {...register("presupuestoAnual", {
              min: {
                value: 0,
                message: "El presupuesto no puede ser negativo.",
              },
            })}
            className="input"
            required
          />
        </div>

        {/* Tipo de actividad */}
        <div>
          <label>Tipo de actividad</label>

          <select
            {...register("tipoActividad")}
            disabled={cargandoCatalogos}
            className="input"
            required
          >
            <option value="">
              {cargandoCatalogos
                ? "Cargando opciones..."
                : "Seleccione un tipo"}
            </option>

            {tiposActividad.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}

            <option value={VALOR_OTRO}>Otro</option>
          </select>

          {tipoSeleccionado === VALOR_OTRO && (
            <input
              type="text"
              value={tipoOtra}
              onChange={(e) => setTipoOtra(e.target.value)}
              placeholder="Especifique el tipo de actividad"
              className="input mt-2"
              required
            />
          )}
        </div>

        {/* Estimación cuantitativa */}
        <div>
          <label>Estimación cuantitativa</label>
          <input
            type="text"
            {...register("estimacionCuantitativa")}
            className="input"
            required
          />
        </div>

        {/* Zona de influencia */}
        <div>
          <label>Zona de influencia</label>

          <select
            {...register("zonaInfluencia")}
            disabled={cargandoCatalogos}
            className="input"
            required
          >
            <option value="">
              {cargandoCatalogos
                ? "Cargando opciones..."
                : "Seleccione una zona"}
            </option>

            {zonasInfluencia.map((zona) => (
              <option key={zona} value={zona}>
                {zona}
              </option>
            ))}

            <option value={VALOR_OTRO}>Otra</option>
          </select>

          {zonaSeleccionada === VALOR_OTRO && (
            <input
              type="text"
              value={zonaOtra}
              onChange={(e) => setZonaOtra(e.target.value)}
              placeholder="Especifique la zona de influencia"
              className="input mt-2"
              required
            />
          )}
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={guardando || cargandoCatalogos}
          className="btn-primary"
        >
          {guardando ? "Registrando..." : "Registrar actividad"}
        </button>

      </form>
    </FormProvider>
  );
}

type PublicacionesForm = {
  nombreProfesor: string;
  tipoPublicacion: string;
  descripcion: string;
  cita: string;
};

export function Publicaciones() {
  const methods = useForm<PublicacionesForm>({
    defaultValues: {
      nombreProfesor: "",
      tipoPublicacion: "",
      descripcion: "",
      cita: "",
    },
  });

  const { register, handleSubmit, watch, reset } = methods;

  const [tiposPublicacion, setTiposPublicacion] = useState<string[]>([]);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [tipoOtra, setTipoOtra] = useState("");

  const tipoSeleccionado = watch("tipoPublicacion");

  // Cargar tipos de publicación
  useEffect(() => {
    const cargarTipos = async () => {
      setCargandoCatalogos(true);

      const { data, error } = await supabase.rpc(
        "obtener_tipo_publicacion"
      );

      if (error) {
        console.error("Error cargando tipos de publicación:", error);
      } else {
        setTiposPublicacion(data ?? []);
      }

      setCargandoCatalogos(false);
    };

    cargarTipos();
  }, []);

  // Registrar publicación
  const onSubmit = async (data: PublicacionesForm) => {
    setGuardando(true);

    try {
      const tipoFinal =
        data.tipoPublicacion === VALOR_OTRO
          ? tipoOtra.trim()
          : data.tipoPublicacion;

      if (data.tipoPublicacion === VALOR_OTRO && !tipoFinal) {
        alert("Debe especificar el tipo de publicación.");
        return;
      }

      const { error } = await supabase.rpc(
        "insertar_publicaciones",
        {
          _nombre_profesor: data.nombreProfesor,
          _tipo_publicacion: tipoFinal,
          _descripcion: data.descripcion,
          _cita: data.cita,
        }
      );

      if (error) throw error;

      alert("Publicación registrada correctamente.");

      reset({
        nombreProfesor: data.nombreProfesor,
        tipoPublicacion: "",
        descripcion: "",
        cita: "",
      });

      setTipoOtra("");

    } catch (error: any) {
      console.error("Error al registrar publicación:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      alert("Error al registrar la publicación.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        <h2 className="text-xl font-bold">
          Registro de publicaciones y otras obras
        </h2>

        {/* Nombre del profesor */}
        <NombreProfesor />

        {/* Tipo de publicación */}
        <div>
          <label>Tipo de publicación</label>

          <select
            {...register("tipoPublicacion")}
            disabled={cargandoCatalogos}
            className="input"
          >
            <option value="">
              {cargandoCatalogos
                ? "Cargando opciones..."
                : "Seleccione un tipo"}
            </option>

            {tiposPublicacion.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}

            <option value={VALOR_OTRO}>Otra</option>
          </select>

          {tipoSeleccionado === VALOR_OTRO && (
            <input
              type="text"
              value={tipoOtra}
              onChange={(e) => setTipoOtra(e.target.value)}
              placeholder="Especifique el tipo de publicación"
              className="input mt-2"
            />
          )}
        </div>

        {/* Descripción */}
        <div>
          <label>Descripción</label>
          <textarea
            {...register("descripcion")}
            className="input"
            rows={4}
          />
        </div>

        {/* Cita */}
        <div>
          <label>Cita bibliográfica</label>
          <textarea
            {...register("cita")}
            className="input"
            rows={4}
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={guardando || cargandoCatalogos}
          className="btn-primary"
        >
          {guardando ? "Registrando..." : "Registrar publicación"}
        </button>

      </form>
    </FormProvider>
  );
}

type DocenciaCursosForm = {
  nombreProfesor: string;
  nombreCurso: string;
  codigo: string;
  grupo: string;
  modalidad: string;
  numeroInicial: number;
  numeroFinal: number;
  rj: number;
  in: number;
  porcentajeAprobados: number;
  notaPromedio: number;
  notaInferior: number;
  notaSuperior: number;
};

type Curso = {
  id: number;
  nombre: string;
  codigo: string;
};

export function DocenciaCursos() {
  const methods = useForm<DocenciaCursosForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreCurso: "",
      codigo: "",
      grupo: "",
      modalidad: "",
      numeroInicial: 0,
      numeroFinal: 0,
      rj: 0,
      in: 0,
      porcentajeAprobados: 0,
      notaPromedio: 0,
      notaInferior: 0,
      notaSuperior: 0,
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
  } = methods;

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");

  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Cargar cursos desde Supabase
  useEffect(() => {
    const cargarCursos = async () => {
      setCargandoCursos(true);

      const { data, error } = await supabase.rpc(
        "obtener_cursos_docencia"
      );

      if (error) {
        console.error("Error cargando cursos:", error);
      } else {
        setCursos((data ?? []) as Curso[]);
      }

      setCargandoCursos(false);
    };

    cargarCursos();
  }, []);

  // Sincronizar nombre del curso y código
  const seleccionarCurso = (indice: string) => {
    setCursoSeleccionado(indice);

    if (indice === "") {
      setValue("nombreCurso", "");
      setValue("codigo", "");
      return;
    }

    const curso = cursos[Number(indice)];

    if (curso) {
      setValue("nombreCurso", curso.nombre);
      setValue("codigo", curso.codigo);
    }
  };

  // Registrar actividad
  const onSubmit = async (data: DocenciaCursosForm) => {
    setGuardando(true);

    try {
      const { error } = await supabase.rpc(
        "insertar_docencia_cursos",
        {
          _nombre_profesor: data.nombreProfesor,
          _nombre_curso: data.nombreCurso,
          _codigo: data.codigo,
          _grupo: data.grupo,
          _modalidad: data.modalidad,
          _numero_inicial: data.numeroInicial,
          _numero_final: data.numeroFinal,
          _rj: data.rj,
          _in: data.in,
          _porcentaje_aprobados: data.porcentajeAprobados,
          _nota_promedio: data.notaPromedio,
          _nota_inferior: data.notaInferior,
          _nota_superior: data.notaSuperior,
        }
      );

      if (error) throw error;

      alert("Curso de docencia registrado correctamente.");

      reset({
        nombreProfesor: data.nombreProfesor,
        nombreCurso: "",
        codigo: "",
        grupo: "",
        modalidad: "",
        numeroInicial: 0,
        numeroFinal: 0,
        rj: 0,
        in: 0,
        porcentajeAprobados: 0,
        notaPromedio: 0,
        notaInferior: 0,
        notaSuperior: 0,
      });

      setCursoSeleccionado("");

    } catch (error: any) {
      console.error("Error al registrar curso de docencia:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      alert("Error al registrar el curso de docencia.");
    } finally {
      setGuardando(false);
    }
  };

  // Conversión de inputs numéricos
  const registrarNumero = (campo: keyof DocenciaCursosForm) => ({
    setValueAs: (value: string) =>
      value === "" ? null : Number(value),
  });

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <h2 className="text-xl font-bold">
          Registro de cursos de docencia
        </h2>

        {/* Profesor */}
        <NombreProfesor />

        {/* Nombre del curso */}
        <div>
          <label>Nombre del curso</label>

          <select
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="input"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando cursos..."
                : "Seleccione un curso"}
            </option>

            {cursos.map((curso, index) => (
              <option key={index} value={index}>
                {curso.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Código */}
        <div>
          <label>Código</label>

          <select
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="input"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando códigos..."
                : "Seleccione un código"}
            </option>

            {cursos.map((curso, index) => (
              <option key={index} value={index}>
                {curso.codigo}
              </option>
            ))}
          </select>
        </div>

        {/* Grupo */}
        <div>
          <label>Grupo</label>
          <input
            type="text"
            {...register("grupo")}
            className="input"
          />
        </div>

        {/* Modalidad */}
        <div>
          <label>Modalidad</label>
          <input
            type="text"
            {...register("modalidad")}
            className="input"
          />
        </div>

        {/* Número inicial */}
        <div>
          <label>Número inicial</label>
          <input
            type="number"
            {...register("numeroInicial", registrarNumero("numeroInicial"))}
            className="input"
          />
        </div>

        {/* Número final */}
        <div>
          <label>Número final</label>
          <input
            type="number"
            {...register("numeroFinal", registrarNumero("numeroFinal"))}
            className="input"
          />
        </div>

        {/* RJ */}
        <div>
          <label>RJ</label>
          <input
            type="number"
            {...register("rj", registrarNumero("rj"))}
            className="input"
          />
        </div>

        {/* IN */}
        <div>
          <label>IN</label>
          <input
            type="number"
            {...register("in", registrarNumero("in"))}
            className="input"
          />
        </div>

        {/* Porcentaje de aprobados */}
        <div>
          <label>Porcentaje de aprobados</label>
          <input
            type="number"
            step="any"
            {...register(
              "porcentajeAprobados",
              registrarNumero("porcentajeAprobados")
            )}
            className="input"
          />
        </div>

        {/* Nota promedio */}
        <div>
          <label>Nota promedio</label>
          <input
            type="number"
            step="any"
            {...register("notaPromedio", registrarNumero("notaPromedio"))}
            className="input"
          />
        </div>

        {/* Nota inferior */}
        <div>
          <label>Nota inferior</label>
          <input
            type="number"
            step="any"
            {...register("notaInferior", registrarNumero("notaInferior"))}
            className="input"
          />
        </div>

        {/* Nota superior */}
        <div>
          <label>Nota superior</label>
          <input
            type="number"
            step="any"
            {...register("notaSuperior", registrarNumero("notaSuperior"))}
            className="input"
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={guardando || cargandoCursos || !cursoSeleccionado}
          className="btn-primary"
        >
          {guardando ? "Registrando..." : "Registrar curso"}
        </button>

      </form>
    </FormProvider>
  );
}

type DocenciaTFGForm = {
  nombreProfesor: string;
  modalidad: string;
  nombreEstudiante: string;
  tituloTFG: string;
  fechaInicio: string;
  estadoAvance: string;
};

export function DocenciaTFG() {
  const methods = useForm<DocenciaTFGForm>({
    defaultValues: {
      nombreProfesor: "",
      modalidad: "",
      nombreEstudiante: "",
      tituloTFG: "",
      fechaInicio: "",
      estadoAvance: "",
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
  } = methods;

  const [modalidades, setModalidades] = useState<string[]>([]);
  const [modalidadOtra, setModalidadOtra] = useState("");

  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const modalidadSeleccionada = watch("modalidad");

  // Cargar modalidades desde Supabase
  useEffect(() => {
    const cargarModalidades = async () => {
      setCargandoCatalogos(true);

      const { data, error } = await supabase.rpc(
        "obtener_modalidad_docencia_tfg"
      );

      if (error) {
        console.error("Error cargando modalidades de TFG:", error);
      } else {
        setModalidades(data ?? []);
      }

      setCargandoCatalogos(false);
    };

    cargarModalidades();
  }, []);

  // Registrar TFG
  const onSubmit = async (data: DocenciaTFGForm) => {
    setGuardando(true);

    try {
      const modalidadFinal =
        data.modalidad === VALOR_OTRO
          ? modalidadOtra.trim()
          : data.modalidad;

      if (data.modalidad === VALOR_OTRO && !modalidadFinal) {
        alert("Debe especificar la modalidad.");
        return;
      }

      const { error } = await supabase.rpc(
        "insertar_docencia_tfg",
        {
          _nombre_profesor: data.nombreProfesor,
          _modalidad: modalidadFinal,
          _nombre_estudiante: data.nombreEstudiante,
          _titulo_tfg: data.tituloTFG,
          _fecha_inicio: data.fechaInicio,
          _estado_avance: data.estadoAvance,
        }
      );

      if (error) throw error;

      alert("TFG registrado correctamente.");

      reset({
        nombreProfesor: data.nombreProfesor,
        modalidad: "",
        nombreEstudiante: "",
        tituloTFG: "",
        fechaInicio: "",
        estadoAvance: "",
      });

      setModalidadOtra("");

    } catch (error: any) {
      console.error("Error al registrar TFG:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      alert("Error al registrar el TFG.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <h2 className="text-xl font-bold">
          Registro de Trabajo Final de Graduación
        </h2>

        {/* Nombre del profesor */}
        <NombreProfesor />

        {/* Modalidad */}
        <div>
          <label>Modalidad</label>

          <select
            {...register("modalidad")}
            disabled={cargandoCatalogos}
            className="input"
          >
            <option value="">
              {cargandoCatalogos
                ? "Cargando modalidades..."
                : "Seleccione una modalidad"}
            </option>

            {modalidades.map((modalidad) => (
              <option key={modalidad} value={modalidad}>
                {modalidad}
              </option>
            ))}

            <option value={VALOR_OTRO}>Otro</option>
          </select>

          {modalidadSeleccionada === VALOR_OTRO && (
            <input
              type="text"
              value={modalidadOtra}
              onChange={(e) => setModalidadOtra(e.target.value)}
              placeholder="Especifique la modalidad"
              className="input mt-2"
            />
          )}
        </div>

        {/* Nombre del estudiante */}
        <div>
          <label>Nombre del estudiante</label>

          <input
            type="text"
            {...register("nombreEstudiante")}
            className="input"
          />
        </div>

        {/* Título del TFG */}
        <div>
          <label>Título del TFG</label>

          <input
            type="text"
            {...register("tituloTFG")}
            className="input"
          />
        </div>

        {/* Fecha de inicio */}
        <div>
          <label>Fecha de inicio</label>

          <input
            type="date"
            {...register("fechaInicio")}
            className="input"
          />
        </div>

        {/* Estado de avance */}
        <div>
          <label>Estado de avance</label>

          <input
            type="text"
            {...register("estadoAvance")}
            className="input"
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={guardando || cargandoCatalogos}
          className="btn-primary"
        >
          {guardando ? "Registrando..." : "Registrar TFG"}
        </button>

      </form>
    </FormProvider>
  );
}

type DocenciaActividadesEspecialesForm = {
  nombreProfesor: string;
  nombreCurso: string;
  codigo: string;
  lugar: string;
  fecha: string;
  descripcion: string;
};

export function DocenciaActividadesEspeciales() {
  const methods = useForm<DocenciaActividadesEspecialesForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreCurso: "",
      codigo: "",
      lugar: "",
      fecha: "",
      descripcion: "",
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
  } = methods;

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");

  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Cargar cursos utilizando la función existente
  useEffect(() => {
    const cargarCursos = async () => {
      setCargandoCursos(true);

      const { data, error } = await supabase.rpc(
        "obtener_cursos_docencia"
      );

      if (error) {
        console.error("Error cargando cursos:", error);
      } else {
        setCursos((data ?? []) as Curso[]);
      }

      setCargandoCursos(false);
    };

    cargarCursos();
  }, []);

  // Sincronizar nombre del curso y código
  const seleccionarCurso = (indice: string) => {
    setCursoSeleccionado(indice);

    if (indice === "") {
      setValue("nombreCurso", "");
      setValue("codigo", "");
      return;
    }

    const curso = cursos[Number(indice)];

    if (curso) {
      setValue("nombreCurso", curso.nombre);
      setValue("codigo", curso.codigo);
    }
  };

  // Registrar actividad especial
  const onSubmit = async (
    data: DocenciaActividadesEspecialesForm
  ) => {
    setGuardando(true);

    try {
      const { error } = await supabase.rpc(
        "insertar_docencia_actividades_especiales",
        {
          _nombre_profesor: data.nombreProfesor,
          _nombre_curso: data.nombreCurso,
          _codigo: data.codigo,
          _lugar: data.lugar,
          _fecha: data.fecha,
          _descripcion: data.descripcion,
        }
      );

      if (error) throw error;

      alert("Actividad especial registrada correctamente.");

      reset({
        nombreProfesor: data.nombreProfesor,
        nombreCurso: "",
        codigo: "",
        lugar: "",
        fecha: "",
        descripcion: "",
      });

      setCursoSeleccionado("");

    } catch (error: any) {
      console.error("Error al registrar actividad especial:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      alert("Error al registrar la actividad especial.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <h2 className="text-xl font-bold">
          Registro de actividades especiales de docencia
        </h2>

        {/* Nombre del profesor */}
        <NombreProfesor />

        {/* Nombre del curso */}
        <div>
          <label>Nombre del curso</label>

          <select
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="input"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando cursos..."
                : "Seleccione un curso"}
            </option>

            {cursos.map((curso, index) => (
              <option key={curso.id} value={index}>
                {curso.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Código */}
        <div>
          <label>Código</label>

          <select
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="input"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando códigos..."
                : "Seleccione un código"}
            </option>

            {cursos.map((curso, index) => (
              <option key={curso.id} value={index}>
                {curso.codigo}
              </option>
            ))}
          </select>
        </div>

        {/* Lugar */}
        <div>
          <label>Lugar</label>

          <input
            type="text"
            {...register("lugar")}
            className="input"
          />
        </div>

        {/* Fecha */}
        <div>
          <label>Fecha</label>

          <input
            type="date"
            {...register("fecha")}
            className="input"
          />
        </div>

        {/* Descripción */}
        <div>
          <label>Descripción</label>

          <textarea
            {...register("descripcion")}
            rows={4}
            className="input"
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={
            guardando ||
            cargandoCursos ||
            !cursoSeleccionado
          }
          className="btn-primary"
        >
          {guardando
            ? "Registrando..."
            : "Registrar actividad"}
        </button>

      </form>
    </FormProvider>
  );
}

type DocenciaGirasForm = {
  nombreProfesor: string;
  nombreCurso: string;
  codigo: string;
  objetivos: string;
  actividadesRealizadas: string;
};

export function DocenciaGiras() {
  const methods = useForm<DocenciaGirasForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreCurso: "",
      codigo: "",
      objetivos: "",
      actividadesRealizadas: "",
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = methods;

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");

  const [cargandoCursos, setCargandoCursos] = useState(true);

  const [mensajeEstado, setMensajeEstado] = useState<{
    tipo: "exito" | "error";
    texto: string;
  } | null>(null);

  // Registrar campos de los selects para validarlos
  register("nombreCurso", {
    required: "Debe seleccionar un curso",
  });

  register("codigo", {
    required: "Debe seleccionar un código",
  });

  // Cargar cursos desde Supabase
  useEffect(() => {
    const cargarCursos = async () => {
      setCargandoCursos(true);

      const { data, error } = await supabase.rpc(
        "obtener_cursos_docencia"
      );

      if (error) {
        console.error("Error cargando cursos:", error);

        setMensajeEstado({
          tipo: "error",
          texto: "No se pudieron cargar los cursos.",
        });
      } else {
        setCursos((data ?? []) as Curso[]);
      }

      setCargandoCursos(false);
    };

    cargarCursos();
  }, []);

  // Emparejar nombre del curso y código
  const seleccionarCurso = (indice: string) => {
    setCursoSeleccionado(indice);

    if (indice === "") {
      setValue("nombreCurso", "", {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("codigo", "", {
        shouldValidate: true,
        shouldDirty: true,
      });

      return;
    }

    const curso = cursos[Number(indice)];

    if (curso) {
      setValue("nombreCurso", curso.nombre, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("codigo", curso.codigo, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  // Registrar gira
  const onSubmit = async (data: DocenciaGirasForm) => {
    setMensajeEstado(null);

    try {
      const { error } = await supabase.rpc(
        "insertar_docencia_giras",
        {
          _nombre_profesor: data.nombreProfesor,
          _nombre_curso: data.nombreCurso,
          _codigo: data.codigo,
          _objetivos: data.objetivos,
          _actividades_realizadas: data.actividadesRealizadas,
        }
      );

      if (error) throw error;

      setMensajeEstado({
        tipo: "exito",
        texto: "Gira de docencia registrada correctamente.",
      });

      reset({
        nombreProfesor: data.nombreProfesor,
        nombreCurso: "",
        codigo: "",
        objetivos: "",
        actividadesRealizadas: "",
      });

      setCursoSeleccionado("");

    } catch (error: any) {
      console.error("Error al registrar gira:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      setMensajeEstado({
        tipo: "error",
        texto: "Error al registrar la gira de docencia.",
      });
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Nombre del curso */}
        <div className="flex flex-col gap-1">
          <label htmlFor="nombreCurso" className="font-medium">
            Nombre del curso
          </label>

          <select
            id="nombreCurso"
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="border border-gray-300 rounded px-3 py-2 bg-white"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando cursos..."
                : "Selecciona un curso"}
            </option>

            {cursos.map((curso, index) => (
              <option key={curso.id} value={index}>
                {curso.nombre}
              </option>
            ))}
          </select>

          {errors.nombreCurso && (
            <span className="text-red-600 text-sm">
              {errors.nombreCurso.message}
            </span>
          )}
        </div>

        {/* Código */}
        <div className="flex flex-col gap-1">
          <label htmlFor="codigo" className="font-medium">
            Código
          </label>

          <select
            id="codigo"
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="border border-gray-300 rounded px-3 py-2 bg-white"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando códigos..."
                : "Selecciona un código"}
            </option>

            {cursos.map((curso, index) => (
              <option key={curso.id} value={index}>
                {curso.codigo}
              </option>
            ))}
          </select>

          {errors.codigo && (
            <span className="text-red-600 text-sm">
              {errors.codigo.message}
            </span>
          )}
        </div>

        {/* Objetivos */}
        <div className="flex flex-col gap-1">
          <label htmlFor="objetivos" className="font-medium">
            Objetivos
          </label>

          <textarea
            id="objetivos"
            rows={4}
            className="border border-gray-300 rounded px-3 py-2"
            {...register("objetivos", {
              required: "Este campo es obligatorio",
            })}
          />

          {errors.objetivos && (
            <span className="text-red-600 text-sm">
              {errors.objetivos.message}
            </span>
          )}
        </div>

        {/* Actividades realizadas */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="actividadesRealizadas"
            className="font-medium"
          >
            Actividades realizadas
          </label>

          <textarea
            id="actividadesRealizadas"
            rows={4}
            className="border border-gray-300 rounded px-3 py-2"
            {...register("actividadesRealizadas", {
              required: "Este campo es obligatorio",
            })}
          />

          {errors.actividadesRealizadas && (
            <span className="text-red-600 text-sm">
              {errors.actividadesRealizadas.message}
            </span>
          )}
        </div>

        {/* Mensaje de estado */}
        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        {/* Botón */}
        <button
          type="submit"
          disabled={isSubmitting || cargandoCursos}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}

type RecursosTecnologicosForm = {
  nombreProfesor: string;
  nombreCurso: string;
  codigo: string;
  recursos: string;
  observaciones: string;
};

type MensajeEstado = {
  tipo: "exito" | "error";
  texto: string;
} | null;

export function DocenciaRecursosTecnologicos() {
  const methods = useForm<RecursosTecnologicosForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreCurso: "",
      codigo: "",
      recursos: "",
      observaciones: "",
    },
  });

  const {
    handleSubmit,
    setValue,
    reset,
    register,
    formState: { errors, isSubmitting },
  } = methods;

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [mensajeEstado, setMensajeEstado] =
    useState<MensajeEstado>(null);

  // Registrar los campos que serán actualizados mediante setValue.
  register("nombreCurso", {
    required: "Debe seleccionar un curso.",
  });

  register("codigo", {
    required: "Debe seleccionar un curso.",
  });

  // Obtener los cursos reutilizando la función existente.
  useEffect(() => {
    const obtenerCursos = async () => {
      setCargandoCursos(true);

      const { data, error } = await supabase.rpc(
        "obtener_cursos_docencia"
      );

      if (error) {
        console.error("Error al obtener cursos:", error);
        setMensajeEstado({
          tipo: "error",
          texto: "No fue posible cargar los cursos.",
        });
      } else {
        setCursos((data ?? []) as Curso[]);
      }

      setCargandoCursos(false);
    };

    obtenerCursos();
  }, []);

  // Mantener sincronizados los selects de nombre y código.
  const seleccionarCurso = (id: string) => {
    setCursoSeleccionado(id);

    const curso = cursos.find(
      (curso) => String(curso.id) === id
    );

    if (curso) {
      setValue("nombreCurso", curso.nombre, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("codigo", curso.codigo, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else {
      setValue("nombreCurso", "", {
        shouldValidate: true,
      });

      setValue("codigo", "", {
        shouldValidate: true,
      });
    }
  };

  const onSubmit = async (data: RecursosTecnologicosForm) => {
    setMensajeEstado(null);

    // Convertir el texto separado por comas en un arreglo.
    const listaRecursos = data.recursos
      .split(",")
      .map((recurso) => recurso.trim())
      .filter((recurso) => recurso.length > 0);

    // Construir el objeto JSONB esperado por PostgreSQL.
    const recursosJSON = {
      "lista recursos": listaRecursos,
    };

    const { error } = await supabase.rpc(
      "insertar_docencia_recursos_tecnologicos",
      {
        _nombre_profesor: data.nombreProfesor,
        _nombre_curso: data.nombreCurso,
        _codigo: data.codigo,
        _recursos: recursosJSON,
        _observaciones: data.observaciones,
      }
    );

    if (error) {
      console.error("Error al registrar recursos tecnológicos:", error);

      setMensajeEstado({
        tipo: "error",
        texto: "Ocurrió un error al registrar los recursos tecnológicos.",
      });

      return;
    }

    setMensajeEstado({
      tipo: "exito",
      texto: "Recursos tecnológicos registrados correctamente.",
    });

    // Limpiar el formulario conservando el profesor.
    reset({
      nombreProfesor: data.nombreProfesor,
      nombreCurso: "",
      codigo: "",
      recursos: "",
      observaciones: "",
    });

    setCursoSeleccionado("");
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Selects emparejados de curso */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Nombre del curso
          </label>

          <select
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="border border-gray-300 rounded px-3 py-2"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando cursos..."
                : "Seleccione un curso"}
            </option>

            {cursos.map((curso) => (
              <option key={curso.id} value={String(curso.id)}>
                {curso.nombre}
              </option>
            ))}
          </select>

          {errors.nombreCurso && (
            <span className="text-red-600 text-sm">
              {errors.nombreCurso.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Código del curso
          </label>

          <select
            value={cursoSeleccionado}
            onChange={(e) => seleccionarCurso(e.target.value)}
            disabled={cargandoCursos}
            className="border border-gray-300 rounded px-3 py-2"
          >
            <option value="">
              {cargandoCursos
                ? "Cargando códigos..."
                : "Seleccione un código"}
            </option>

            {cursos.map((curso) => (
              <option key={curso.id} value={String(curso.id)}>
                {curso.codigo}
              </option>
            ))}
          </select>

          {errors.codigo && (
            <span className="text-red-600 text-sm">
              {errors.codigo.message}
            </span>
          )}
        </div>

        {/* Recursos tecnológicos */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Recursos tecnológicos
          </label>

          <input
            type="text"
            placeholder="Ej. Proyector, Computadora, Cámara"
            {...register("recursos", {
              required: "Debe especificar los recursos tecnológicos.",
              validate: (value) =>
                value.split(",").some((recurso) => recurso.trim().length > 0) ||
                "Debe ingresar al menos un recurso.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          <span className="text-sm text-gray-500">
            Escriba los recursos separados por comas (,).
            Ejemplo: Proyector, Computadora, Cámara.
          </span>

          {errors.recursos && (
            <span className="text-red-600 text-sm">
              {errors.recursos.message}
            </span>
          )}
        </div>

        {/* Observaciones */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Observaciones
          </label>

          <textarea
            {...register("observaciones")}
            className="border border-gray-300 rounded px-3 py-2"
            rows={4}
          />
        </div>

        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || cargandoCursos}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}

type AcademicoAdministrativaForm = {
  nombreProfesor: string;
  nombreActividad: string;
  resumen: string;
};

export function AcademicoAdministrativas() {
  const methods = useForm<AcademicoAdministrativaForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreActividad: "",
      resumen: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    formState: { errors, isSubmitting },
  } = methods;

  const [mensajeEstado, setMensajeEstado] =
    useState<MensajeEstado>(null);

  const onSubmit = async (data: AcademicoAdministrativaForm) => {
    setMensajeEstado(null);

    const { error } = await supabase.rpc(
      "insertar_actividades_academico-administrativas",
      {
        _nombre_profesor: data.nombreProfesor,
        _nombre_actividad: data.nombreActividad,
        _resumen: data.resumen,
      }
    );

    if (error) {
      console.error(
        "Error al registrar actividad académico-administrativa:",
        error
      );

      setMensajeEstado({
        tipo: "error",
        texto: "Ocurrió un error al registrar la actividad.",
      });

      return;
    }

    setMensajeEstado({
      tipo: "exito",
      texto: "Actividad académico-administrativa registrada correctamente.",
    });

    reset({
      nombreProfesor: data.nombreProfesor,
      nombreActividad: "",
      resumen: "",
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Nombre de la actividad */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Nombre de la actividad
          </label>

          <input
            type="text"
            {...register("nombreActividad", {
              required: "Debe ingresar el nombre de la actividad.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.nombreActividad && (
            <span className="text-red-600 text-sm">
              {errors.nombreActividad.message}
            </span>
          )}
        </div>

        {/* Resumen */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Resumen de la actividad
          </label>

          <textarea
            rows={4}
            {...register("resumen", {
              required: "Debe ingresar un resumen de la actividad.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.resumen && (
            <span className="text-red-600 text-sm">
              {errors.resumen.message}
            </span>
          )}
        </div>

        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}

type CapacitacionForm = {
  nombreProfesor: string;
  nombreCapacitacion: string;
  organizador: string;
  duracion: string;
  inicio: string;
  fin: string;
  lugar: string;
};

export function Capacitacion() {
  const methods = useForm<CapacitacionForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreCapacitacion: "",
      organizador: "",
      duracion: "",
      inicio: "",
      fin: "",
      lugar: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    watch,
    formState: { errors, isSubmitting },
  } = methods;

  const [mensajeEstado, setMensajeEstado] =
    useState<MensajeEstado>(null);

  const fechaInicio = watch("inicio");

  const onSubmit = async (data: CapacitacionForm) => {
    setMensajeEstado(null);

    const { error } = await supabase.rpc(
      "insertar_actividades_de_capacitacion",
      {
        _nombre_profesor: data.nombreProfesor,
        _nombre_capacitacion: data.nombreCapacitacion,
        _organizador: data.organizador,
        _duracion: data.duracion,
        _inicio: data.inicio,
        _fin: data.fin,
        _lugar: data.lugar,
      }
    );

    if (error) {
      console.error(
        "Error al registrar capacitación:",
        error
      );

      setMensajeEstado({
        tipo: "error",
        texto: "Ocurrió un error al registrar la capacitación.",
      });

      return;
    }

    setMensajeEstado({
      tipo: "exito",
      texto: "Capacitación registrada correctamente.",
    });

    reset({
      nombreProfesor: data.nombreProfesor,
      nombreCapacitacion: "",
      organizador: "",
      duracion: "",
      inicio: "",
      fin: "",
      lugar: "",
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Nombre de la capacitación */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Nombre de la capacitación
          </label>

          <input
            type="text"
            {...register("nombreCapacitacion", {
              required: "Debe ingresar el nombre de la capacitación.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.nombreCapacitacion && (
            <span className="text-red-600 text-sm">
              {errors.nombreCapacitacion.message}
            </span>
          )}
        </div>

        {/* Organizador */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Organizador
          </label>

          <input
            type="text"
            {...register("organizador", {
              required: "Debe ingresar el organizador.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.organizador && (
            <span className="text-red-600 text-sm">
              {errors.organizador.message}
            </span>
          )}
        </div>

        {/* Duración */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Duración
          </label>

          <input
            type="text"
            placeholder="Ej. 20 horas"
            {...register("duracion", {
              required: "Debe ingresar la duración.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.duracion && (
            <span className="text-red-600 text-sm">
              {errors.duracion.message}
            </span>
          )}
        </div>

        {/* Fecha de inicio */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de inicio
          </label>

          <input
            type="date"
            {...register("inicio", {
              required: "Debe seleccionar la fecha de inicio.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.inicio && (
            <span className="text-red-600 text-sm">
              {errors.inicio.message}
            </span>
          )}
        </div>

        {/* Fecha de finalización */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de finalización
          </label>

          <input
            type="date"
            min={fechaInicio || undefined}
            {...register("fin", {
              required: "Debe seleccionar la fecha de finalización.",
              validate: (value) =>
                !fechaInicio ||
                value >= fechaInicio ||
                "La fecha de finalización no puede ser anterior a la fecha de inicio.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.fin && (
            <span className="text-red-600 text-sm">
              {errors.fin.message}
            </span>
          )}
        </div>

        {/* Lugar */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Lugar
          </label>

          <input
            type="text"
            {...register("lugar", {
              required: "Debe ingresar el lugar.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.lugar && (
            <span className="text-red-600 text-sm">
              {errors.lugar.message}
            </span>
          )}
        </div>

        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}

type InternacionalizacionForm = {
  nombreProfesor: string;
  tipoActividad: string;
  inicio: string;
  fin: string;
  lugar: string;
  otrosParticipantes: string;
  institucionContraparte: string;
  personasContraparte: string;
  descripcion: string;
};

export function Internacionalizacion() {
  const methods = useForm<InternacionalizacionForm>({
    defaultValues: {
      nombreProfesor: "",
      tipoActividad: "",
      inicio: "",
      fin: "",
      lugar: "",
      otrosParticipantes: "",
      institucionContraparte: "",
      personasContraparte: "",
      descripcion: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    watch,
    formState: { errors, isSubmitting },
  } = methods;

  const [mensajeEstado, setMensajeEstado] =
    useState<MensajeEstado>(null);

  const fechaInicio = watch("inicio");

  const onSubmit = async (data: InternacionalizacionForm) => {
    setMensajeEstado(null);

    // Convertir los participantes separados por comas en un arreglo.
    const listaParticipantes = data.otrosParticipantes
      .split(",")
      .map((participante) => participante.trim())
      .filter((participante) => participante.length > 0);

    // Construir el JSONB de otros participantes.
    const otrosParticipantesJSON = {
      participantes: listaParticipantes,
    };

    // Convertir las personas contraparte separadas por comas en un arreglo.
    const listaContrapartes = data.personasContraparte
      .split(",")
      .map((persona) => persona.trim())
      .filter((persona) => persona.length > 0);

    // Construir el JSONB de personas contraparte.
    const personasContraparteJSON = {
      contrapartes: listaContrapartes,
    };

    const { error } = await supabase.rpc(
      "insertar_actividades_de_internacionalizacion",
      {
        _nombre_profesor: data.nombreProfesor,
        _tipo_actividad: data.tipoActividad,
        _inicio: data.inicio,
        _fin: data.fin,
        _lugar: data.lugar,
        _otros_participantes: otrosParticipantesJSON,
        _institucion_contraparte: data.institucionContraparte,
        _personas_contraparte: personasContraparteJSON,
        _descripcion: data.descripcion,
      }
    );

    if (error) {
      console.error(
        "Error al registrar actividad de internacionalización:",
        error
      );

      setMensajeEstado({
        tipo: "error",
        texto: "Ocurrió un error al registrar la actividad.",
      });

      return;
    }

    setMensajeEstado({
      tipo: "exito",
      texto: "Actividad de internacionalización registrada correctamente.",
    });

    // Limpiar el formulario conservando el profesor.
    reset({
      nombreProfesor: data.nombreProfesor,
      tipoActividad: "",
      inicio: "",
      fin: "",
      lugar: "",
      otrosParticipantes: "",
      institucionContraparte: "",
      personasContraparte: "",
      descripcion: "",
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Tipo de actividad */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Tipo de actividad
          </label>

          <input
            type="text"
            {...register("tipoActividad", {
              required: "Debe ingresar el tipo de actividad.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.tipoActividad && (
            <span className="text-red-600 text-sm">
              {errors.tipoActividad.message}
            </span>
          )}
        </div>

        {/* Fecha de inicio */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de inicio
          </label>

          <input
            type="date"
            {...register("inicio", {
              required: "Debe seleccionar la fecha de inicio.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.inicio && (
            <span className="text-red-600 text-sm">
              {errors.inicio.message}
            </span>
          )}
        </div>

        {/* Fecha de finalización */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de finalización
          </label>

          <input
            type="date"
            min={fechaInicio || undefined}
            {...register("fin", {
              required: "Debe seleccionar la fecha de finalización.",
              validate: (value) =>
                !fechaInicio ||
                value >= fechaInicio ||
                "La fecha de finalización no puede ser anterior a la fecha de inicio.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.fin && (
            <span className="text-red-600 text-sm">
              {errors.fin.message}
            </span>
          )}
        </div>

        {/* Lugar */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Lugar
          </label>

          <input
            type="text"
            {...register("lugar", {
              required: "Debe ingresar el lugar.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.lugar && (
            <span className="text-red-600 text-sm">
              {errors.lugar.message}
            </span>
          )}
        </div>

        {/* Otros participantes */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Otros participantes
          </label>

          <input
            type="text"
            placeholder="Ej. Juan Pérez, María López, Carlos Rodríguez"
            {...register("otrosParticipantes", {
              required: "Debe ingresar los otros participantes.",
              validate: (value) =>
                value.split(",").some((participante) =>
                  participante.trim().length > 0
                ) || "Debe ingresar al menos un participante.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          <span className="text-sm text-gray-500">
            Escriba los nombres separados por comas (,).
          </span>

          {errors.otrosParticipantes && (
            <span className="text-red-600 text-sm">
              {errors.otrosParticipantes.message}
            </span>
          )}
        </div>

        {/* Institución contraparte */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Institución contraparte
          </label>

          <input
            type="text"
            {...register("institucionContraparte", {
              required: "Debe ingresar la institución contraparte.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.institucionContraparte && (
            <span className="text-red-600 text-sm">
              {errors.institucionContraparte.message}
            </span>
          )}
        </div>

        {/* Personas contraparte */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Personas contraparte
          </label>

          <input
            type="text"
            placeholder="Ej. Ana García, Pedro Sánchez"
            {...register("personasContraparte", {
              required: "Debe ingresar las personas contraparte.",
              validate: (value) =>
                value.split(",").some((persona) =>
                  persona.trim().length > 0
                ) || "Debe ingresar al menos una persona contraparte.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          <span className="text-sm text-gray-500">
            Escriba los nombres separados por comas (,).
          </span>

          {errors.personasContraparte && (
            <span className="text-red-600 text-sm">
              {errors.personasContraparte.message}
            </span>
          )}
        </div>

        {/* Descripción */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Descripción de la actividad
          </label>

          <textarea
            rows={4}
            {...register("descripcion", {
              required: "Debe ingresar una descripción.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.descripcion && (
            <span className="text-red-600 text-sm">
              {errors.descripcion.message}
            </span>
          )}
        </div>

        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}

type PremiosForm = {
  nombreProfesor: string;
  nombrePremio: string;
  fecha: string;
  lugar: string;
  entidad: string;
};

export function PremiosReconocimientos() {
  const methods = useForm<PremiosForm>({
    defaultValues: {
      nombreProfesor: "",
      nombrePremio: "",
      fecha: "",
      lugar: "",
      entidad: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    formState: { errors, isSubmitting },
  } = methods;

  const [mensajeEstado, setMensajeEstado] =
    useState<MensajeEstado>(null);

  const onSubmit = async (data: PremiosForm) => {
    setMensajeEstado(null);

    const { error } = await supabase.rpc(
      "insertar_premios_o_reconocimientos",
      {
        _nombre_profesor: data.nombreProfesor,
        _nombre_premio: data.nombrePremio,
        _fecha: data.fecha,
        _lugar: data.lugar,
        _entidad: data.entidad,
      }
    );

    if (error) {
      console.error(
        "Error al registrar premio o reconocimiento:",
        error
      );

      setMensajeEstado({
        tipo: "error",
        texto: "Ocurrió un error al registrar el premio o reconocimiento.",
      });

      return;
    }

    setMensajeEstado({
      tipo: "exito",
      texto: "Premio o reconocimiento registrado correctamente.",
    });

    reset({
      nombreProfesor: data.nombreProfesor,
      nombrePremio: "",
      fecha: "",
      lugar: "",
      entidad: "",
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Nombre del premio */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Nombre del premio o reconocimiento
          </label>

          <input
            type="text"
            {...register("nombrePremio", {
              required: "Debe ingresar el nombre del premio o reconocimiento.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.nombrePremio && (
            <span className="text-red-600 text-sm">
              {errors.nombrePremio.message}
            </span>
          )}
        </div>

        {/* Fecha */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de obtención
          </label>

          <input
            type="date"
            {...register("fecha", {
              required: "Debe seleccionar la fecha.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.fecha && (
            <span className="text-red-600 text-sm">
              {errors.fecha.message}
            </span>
          )}
        </div>

        {/* Lugar */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Lugar
          </label>

          <input
            type="text"
            {...register("lugar", {
              required: "Debe ingresar el lugar.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.lugar && (
            <span className="text-red-600 text-sm">
              {errors.lugar.message}
            </span>
          )}
        </div>

        {/* Entidad */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Entidad que otorga el premio
          </label>

          <input
            type="text"
            {...register("entidad", {
              required: "Debe ingresar la entidad.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.entidad && (
            <span className="text-red-600 text-sm">
              {errors.entidad.message}
            </span>
          )}
        </div>

        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}

type LaboresEspecialesForm = {
  nombreProfesor: string;
  nombreActividad: string;
  inicio: string;
  fin: string;
  documentacion: string;
  resultados: string;
  informacion: string;
  participacionEstudiantil: string;
};

export function LaboresEspeciales() {
  const methods = useForm<LaboresEspecialesForm>({
    defaultValues: {
      nombreProfesor: "",
      nombreActividad: "",
      inicio: "",
      fin: "",
      documentacion: "",
      resultados: "",
      informacion: "",
      participacionEstudiantil: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    watch,
    formState: { errors, isSubmitting },
  } = methods;

  const [mensajeEstado, setMensajeEstado] =
    useState<MensajeEstado>(null);

  const fechaInicio = watch("inicio");

  const onSubmit = async (data: LaboresEspecialesForm) => {
    setMensajeEstado(null);

    // Convertir los estudiantes separados por comas en un arreglo.
    const listaEstudiantes = data.participacionEstudiantil
      .split(",")
      .map((estudiante) => estudiante.trim())
      .filter((estudiante) => estudiante.length > 0);

    // Construir el objeto JSONB esperado por PostgreSQL.
    const participacionEstudiantilJSON = {
      participacion_estudiantil: listaEstudiantes,
    };

    const { error } = await supabase.rpc(
      "insertar_labores_especiales",
      {
        _nombre_profesor: data.nombreProfesor,
        _nombre_actividad: data.nombreActividad,
        _inicio: data.inicio,
        _fin: data.fin,
        _documentacion: data.documentacion,
        _resultados: data.resultados,
        _informacion: data.informacion,
        _participacion_estudiantil: participacionEstudiantilJSON,
      }
    );

    if (error) {
      console.error(
        "Error al registrar labor especial:",
        error
      );

      setMensajeEstado({
        tipo: "error",
        texto: "Ocurrió un error al registrar la labor especial.",
      });

      return;
    }

    setMensajeEstado({
      tipo: "exito",
      texto: "Labor especial registrada correctamente.",
    });

    // Limpiar el formulario conservando el profesor.
    reset({
      nombreProfesor: data.nombreProfesor,
      nombreActividad: "",
      inicio: "",
      fin: "",
      documentacion: "",
      resultados: "",
      informacion: "",
      participacionEstudiantil: "",
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 max-w-xl"
      >
        <NombreProfesor />

        {/* Nombre de la actividad */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Nombre de la actividad
          </label>

          <input
            type="text"
            {...register("nombreActividad", {
              required: "Debe ingresar el nombre de la actividad.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.nombreActividad && (
            <span className="text-red-600 text-sm">
              {errors.nombreActividad.message}
            </span>
          )}
        </div>

        {/* Fecha de inicio */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de inicio
          </label>

          <input
            type="date"
            {...register("inicio", {
              required: "Debe seleccionar la fecha de inicio.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.inicio && (
            <span className="text-red-600 text-sm">
              {errors.inicio.message}
            </span>
          )}
        </div>

        {/* Fecha de finalización */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Fecha de finalización
          </label>

          <input
            type="date"
            min={fechaInicio || undefined}
            {...register("fin", {
              required: "Debe seleccionar la fecha de finalización.",
              validate: (value) =>
                !fechaInicio ||
                value >= fechaInicio ||
                "La fecha de finalización no puede ser anterior a la fecha de inicio.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.fin && (
            <span className="text-red-600 text-sm">
              {errors.fin.message}
            </span>
          )}
        </div>

        {/* Documentación */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Documentación
          </label>

          <textarea
            rows={3}
            {...register("documentacion", {
              required: "Debe ingresar la documentación.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.documentacion && (
            <span className="text-red-600 text-sm">
              {errors.documentacion.message}
            </span>
          )}
        </div>

        {/* Resultados */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Resultados
          </label>

          <textarea
            rows={3}
            {...register("resultados", {
              required: "Debe ingresar los resultados.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.resultados && (
            <span className="text-red-600 text-sm">
              {errors.resultados.message}
            </span>
          )}
        </div>

        {/* Información adicional */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Información adicional
          </label>

          <textarea
            rows={3}
            {...register("informacion", {
              required: "Debe ingresar la información adicional.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          {errors.informacion && (
            <span className="text-red-600 text-sm">
              {errors.informacion.message}
            </span>
          )}
        </div>

        {/* Participación estudiantil */}
        <div className="flex flex-col gap-1">
          <label className="font-medium">
            Participación estudiantil
          </label>

          <input
            type="text"
            placeholder="Ej. Juan Pérez, María López, Carlos Rodríguez"
            {...register("participacionEstudiantil", {
              required: "Debe ingresar los estudiantes participantes.",
              validate: (value) =>
                value.split(",").some((estudiante) =>
                  estudiante.trim().length > 0
                ) || "Debe ingresar al menos un estudiante.",
            })}
            className="border border-gray-300 rounded px-3 py-2"
          />

          <span className="text-sm text-gray-500">
            Escriba los nombres de los estudiantes separados por comas (,).
          </span>

          {errors.participacionEstudiantil && (
            <span className="text-red-600 text-sm">
              {errors.participacionEstudiantil.message}
            </span>
          )}
        </div>

        {mensajeEstado && (
          <p
            className={`text-sm font-medium ${
              mensajeEstado.tipo === "exito"
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {mensajeEstado.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-950 text-white px-4 py-2 rounded w-fit cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "Registrando..." : "Registrar"}
        </button>
      </form>
    </FormProvider>
  );
}