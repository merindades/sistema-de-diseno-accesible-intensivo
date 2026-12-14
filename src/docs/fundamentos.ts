/*
 * Datos de las páginas de Fundamentos.
 * Nombres y descripciones copiados de Figma (variables y página "Fundamentos").
 * Los valores NO están aquí: se leen en vivo de src/tokens/tokens.css.
 */

/** Nombre de la variable en Figma → nombre en CSS (regla de la página Documentación). */
export const cssVar = (figmaName: string) => `--${figmaName.replaceAll('/', '-')}`

export const paleta = [
  'blanco',
  'crema-100',
  'gris-400',
  'gris-600',
  'tinta-900',
  'teja-500',
  'teja-700',
  'rojo-700',
  'rojo-100',
  'verde-700',
  'verde-100',
] as const

export type TipoContraste = 'texto' | 'no-texto' | 'fondo'

export interface Rol {
  /** Nombre exacto de la variable en Figma */
  nombre: string
  /** Descripción de la variable en Figma */
  descripcion: string
  /** Texto de uso de la página Fundamentos de Figma */
  uso: string
  /** Qué umbral de contraste se le exige */
  tipo: TipoContraste
  /** Fondos (roles) sobre los que se usa, según Figma */
  sobre: string[]
}

export interface GrupoRoles {
  titulo: string
  roles: Rol[]
}

export const gruposRoles: GrupoRoles[] = [
  {
    titulo: 'Fondos',
    roles: [
      {
        nombre: 'color/background/page',
        descripcion: 'Fondo de todas las páginas.',
        uso: 'Fondo general de las pantallas.',
        tipo: 'fondo',
        sobre: [],
      },
      {
        nombre: 'color/background/card',
        descripcion: 'Fondo de las tarjetas de obra y de los diálogos.',
        uso: 'Tarjetas y superficies destacadas.',
        tipo: 'fondo',
        sobre: [],
      },
      {
        nombre: 'color/background/error',
        descripcion: 'Fondo del mensaje de error.',
        uso: 'Fondo de los avisos de error.',
        tipo: 'fondo',
        sobre: [],
      },
      {
        nombre: 'color/background/success',
        descripcion: 'Fondo del mensaje de éxito.',
        uso: 'Fondo de los avisos de éxito.',
        tipo: 'fondo',
        sobre: [],
      },
    ],
  },
  {
    titulo: 'Texto',
    roles: [
      {
        nombre: 'color/text/primary',
        descripcion: 'Texto principal y títulos. Sobre page y card.',
        uso: 'Títulos y texto principal.',
        tipo: 'texto',
        sobre: ['color/background/page', 'color/background/card'],
      },
      {
        nombre: 'color/text/secondary',
        descripcion: 'Texto secundario: autoría, técnica, fechas. Sobre page y card.',
        uso: 'Texto de apoyo: autoría y ayudas.',
        tipo: 'texto',
        sobre: ['color/background/page', 'color/background/card'],
      },
      {
        nombre: 'color/text/tertiary',
        descripcion: 'Notas pequeñas: referencia del lote, pies de foto. Sobre page y card.',
        uso: 'Notas pequeñas y texto de ayuda.',
        tipo: 'texto',
        sobre: ['color/background/page', 'color/background/card'],
      },
    ],
  },
  {
    titulo: 'Acción y marca',
    roles: [
      {
        nombre: 'color/action',
        descripcion: 'Botones principales, enlaces y la opción elegida. Sobre page y card.',
        uso: 'Fondo del botón principal.',
        tipo: 'texto',
        sobre: ['color/background/page', 'color/background/card'],
      },
      {
        nombre: 'color/on-action',
        descripcion: 'Texto e iconos encima de color/action.',
        uso: 'Texto e iconos sobre color/action.',
        tipo: 'texto',
        sobre: ['color/action'],
      },
      {
        nombre: 'color/brand',
        descripcion: 'Detalles de marca y titulares grandes. Sobre page.',
        uso: 'Marca y enlaces.',
        tipo: 'texto',
        sobre: ['color/background/page'],
      },
      {
        nombre: 'color/focus',
        descripcion: 'Contorno de foco de todos los componentes. Sobre page y card.',
        uso: 'Anillo de foco de 3 px.',
        tipo: 'no-texto',
        sobre: ['color/background/page', 'color/background/card'],
      },
      {
        nombre: 'color/border',
        descripcion: 'Borde de campos y botones secundarios. Sobre page y card.',
        uso: 'Bordes de controles.',
        tipo: 'no-texto',
        sobre: ['color/background/page', 'color/background/card'],
      },
    ],
  },
  {
    titulo: 'Estado',
    roles: [
      {
        nombre: 'color/error',
        descripcion: 'Texto e icono de error. Sobre color/background/error.',
        uso: 'Texto e iconos de error y botón de peligro.',
        tipo: 'texto',
        sobre: ['color/background/error'],
      },
      {
        nombre: 'color/success',
        descripcion: 'Texto e icono de éxito. Sobre color/background/success.',
        uso: 'Texto e iconos de éxito.',
        tipo: 'texto',
        sobre: ['color/background/success'],
      },
    ],
  },
]

export interface EstiloTexto {
  nombre: string
  /** Sufijo del token: --text-<clave> y .text-<clave> */
  clave: string
  especificacion: string
  uso: string
  muestra: string
  /** Variable de tamaño de Figma */
  tamano: string
}

export const estilosTexto: EstiloTexto[] = [
  {
    nombre: 'Título 1',
    clave: 'titulo-1',
    especificacion: 'Inter Bold · 36 px · interlineado 120 %',
    uso: 'Título de página. Uno por pantalla.',
    muestra: 'Obras únicas de artistas del norte',
    tamano: 'font-size/heading-1',
  },
  {
    nombre: 'Título 2',
    clave: 'titulo-2',
    especificacion: 'Inter Semi Bold · 24 px · interlineado 120 %',
    uso: 'Títulos de sección, de tarjeta y de diálogo.',
    muestra: 'Obras únicas de artistas del norte',
    tamano: 'font-size/heading-2',
  },
  {
    nombre: 'Cuerpo',
    clave: 'cuerpo',
    especificacion: 'Inter Regular · 16 px · interlineado 150 %',
    uso: 'Texto general y descripciones.',
    muestra: 'Obras únicas de artistas del norte',
    tamano: 'font-size/body',
  },
  {
    nombre: 'Pequeño',
    clave: 'pequeno',
    especificacion: 'Inter Regular · 14 px · interlineado 150 %',
    uso: 'Notas, ayudas y metadatos.',
    muestra: 'Obras únicas de artistas del norte',
    tamano: 'font-size/small',
  },
  {
    nombre: 'Botón',
    clave: 'boton',
    especificacion: 'Inter Semi Bold · 16 px · interlineado 150 %',
    uso: 'Etiquetas de botones y controles.',
    muestra: 'Obras únicas de artistas del norte',
    tamano: 'font-size/body',
  },
  {
    nombre: 'Enlace',
    clave: 'enlace',
    especificacion: 'Inter Regular · 16 px · interlineado 150 % · subrayado',
    uso: 'Texto de los enlaces.',
    muestra: 'Obras únicas de artistas del norte',
    tamano: 'font-size/body',
  },
  {
    nombre: 'Portada',
    clave: 'portada',
    especificacion: 'Inter Bold · 72 px · interlineado 110 %',
    uso: 'Solo en la portada del sistema.',
    muestra: 'Arte Norte',
    tamano: 'font-size/display',
  },
]

export const espacios = [
  'space/1',
  'space/2',
  'space/3',
  'space/4',
  'space/5',
  'space/6',
  'space/7',
  'space/8',
]
