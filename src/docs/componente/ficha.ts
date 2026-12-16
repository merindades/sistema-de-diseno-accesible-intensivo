/*
 * Forma de la ficha de una componente en código (`Nombre.ficha.ts`).
 *
 * Es la misma ficha que en Figma, más lo que pide la APG. Se rellena ANTES de
 * escribir la componente y sirve para dos cosas:
 *   1. La página de documentación dibuja con ella sus tablas (bloques.tsx).
 *   2. El script de revisión de la skill comprueba que cada tecla, cada atributo
 *      ARIA y cada variante de Figma tiene una historia que lo demuestra.
 */

/** Nombre de una historia: el `export const` de Nombre.stories.tsx. */
export type Historia = string

export interface Ficha {
  /** Nombre en Figma: «Casilla». */
  nombre: string
  /** Para qué sirve, en una frase. Sale de la ficha de Figma. */
  descripcion: string
  /** Estado en Figma: «Borrador · 0.1» o «Estable · 1.0». */
  estado: string
  figma: {
    /** Página ↳ de Figma. */
    pagina: string
    /** Enlace a esa página. */
    url: string
  }
  codigo: {
    /** Nombre del componente en código: `Casilla`. */
    nombre: string
    /** Título de Storybook: «Arte Norte/Átomos/Casilla». */
    titulo: string
    /** Base de React Aria y enlace a su documentación. */
    base: { nombre: string; url: string }
  }
  /** Una fila por variante de Figma, con la historia que la muestra. */
  variantes: { figma: string; historia: Historia }[]
  /** Partes, en el orden de la anatomía de Figma. */
  anatomia: { parte: string; texto: string }[]
  /** Tokens que usa el CSS de la componente y para qué. */
  tokens: { token: string; para: string }[]
  uso: { haz: string; noHagas: string }
  accesibilidad: {
    /** Patrón de la APG: nombre y enlace. Sin patrón, `null` y se explica en `sinPatron`. */
    patron: { nombre: string; url: string } | null
    sinPatron?: string
    /** De dónde sale el nombre accesible. */
    nombre: string
    /** Cada tecla de la APG, lo que hace y la historia que lo prueba. */
    teclado: { tecla: string; accion: string; historia: Historia }[]
    /** Cada rol, estado o propiedad de la APG, cuándo aparece y la historia que lo prueba. */
    aria: { atributo: string; cuando: string; historia: Historia }[]
    /** Lo que React Aria hace distinto de la APG. Manda React Aria; aquí se explica. */
    diferencias: { tema: string; apg: string; reactAria: string }[]
    /** Lo que solo se puede comprobar a mano, con VoiceOver o con zoom. */
    manual: string[]
  }
  /** Cómo se llama en código cada propiedad de Figma. */
  propiedades: { figma: string; codigo: string }[]
}
