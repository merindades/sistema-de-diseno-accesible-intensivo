import type { ReactNode } from 'react'
import { Button, type PressEvent } from 'react-aria-components'
import { IconoCerrar, IconoPapelera } from '../Icono'
import './Boton.css'

export interface BotonProps {
  /** Un verbo que dice qué pasa al pulsar: «Pagar», «Quitar». */
  texto: string
  /**
   * `principal`: la acción más importante, una por pantalla.
   * `secundario`: el resto.
   * `peligro`: destruye algo y no se puede deshacer (en Figma, «Botón de peligro»).
   */
  variante?: 'principal' | 'secundario' | 'peligro'
  /** Si es `false`, el texto no se ve, pero sigue dando nombre al botón. Úsalo solo junto a `mostrarIcono`. */
  mostrarTexto?: boolean
  /** Muestra el icono delante del texto. */
  mostrarIcono?: boolean
  /** Icono que se muestra. Por defecto, la papelera; en `peligro`, la cruz de cerrar. */
  icono?: ReactNode
  /**
   * Nombre accesible, cuando el texto no basta. Si el botón se repite en una lista,
   * añade el objeto: «Quitar de la cesta: Arco». Debe empezar por el texto visible.
   */
  label?: string
  /** Desactiva el botón: no recibe foco ni responde. */
  isDisabled?: boolean
  /** Tipo de botón HTML. Usa `submit` para enviar un formulario. */
  type?: 'button' | 'submit' | 'reset'
  /** Se ejecuta al activarlo con ratón, toque, Intro o Espacio. */
  onPress?: (evento: PressEvent) => void
}

/** Lanza una acción en la página: pagar, quitar, confirmar. Si lleva a otra página, usa Enlace. */
export function Boton({
  texto,
  variante = 'principal',
  mostrarTexto = true,
  mostrarIcono = false,
  icono = variante === 'peligro' ? <IconoCerrar /> : <IconoPapelera />,
  label,
  isDisabled = false,
  type = 'button',
  onPress,
}: BotonProps) {
  return (
    <Button
      className={`boton boton--${variante}`}
      aria-label={label ?? (mostrarTexto ? undefined : texto)}
      isDisabled={isDisabled}
      type={type}
      onPress={onPress}
    >
      {mostrarIcono && icono}
      {mostrarTexto && texto}
    </Button>
  )
}
