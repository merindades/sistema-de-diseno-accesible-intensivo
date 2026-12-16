/*
 * Iconos del sistema, dibujados en Figma (página Componentes).
 * Son decorativos: el nombre accesible lo pone el control que los contiene.
 * Heredan el color del texto (currentColor).
 */
import type { ReactNode } from 'react'

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

/** Figma: Icono/Cerrar */
export function IconoCerrar() {
  return (
    <Icono>
      <path d="M6 6L18 18M18 6L6 18" />
    </Icono>
  )
}

/** Figma: Icono/Papelera. Quitar o borrar. */
export function IconoPapelera() {
  return (
    <Icono>
      <path d="M4 7H20M10 11V17M14 11V17M6 7L7 20H17L18 7M9 7V4H15V7" />
    </Icono>
  )
}

/** Figma: Icono/Correcto. La marca de la Casilla marcada. */
export function IconoCorrecto() {
  return (
    <Icono>
      <path d="M5 12.5L9.5 17L19 7.5" />
    </Icono>
  )
}

/** Figma: Icono/Menos. La marca de la Casilla indeterminada. */
export function IconoMenos() {
  return (
    <Icono>
      <path d="M6 12H18" />
    </Icono>
  )
}
