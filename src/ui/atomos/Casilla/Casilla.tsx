import { CheckboxButton, CheckboxField, FieldError } from 'react-aria-components'
import { IconoCorrecto, IconoMenos } from '../Icono'
import './Casilla.css'

export interface CasillaProps {
  /** Texto visible y nombre accesible: «Es para regalo». Pulsarlo también marca la casilla. */
  etiqueta: string
  /** Marcada (controlada). Úsala junto a `onChange`. */
  isSelected?: boolean
  /** Marcada al empezar, si no la controlas con `isSelected`. */
  defaultSelected?: boolean
  /**
   * Muestra un guion: algunas opciones de un grupo están marcadas y otras no.
   * Lo pones y lo quitas tú; pulsar la casilla no lo quita.
   */
  isIndeterminate?: boolean
  /** Desactiva la casilla: no recibe foco ni se puede marcar. */
  isDisabled?: boolean
  /** Estado Error. Escribe también `textoError`: el color solo no basta. */
  isInvalid?: boolean
  /** Explica qué falta. Se ve y se lee en el estado Error: «Marca la casilla para continuar». */
  textoError?: string
  /** Obligatoria en un formulario. */
  isRequired?: boolean
  /** Nombre del campo en un formulario. */
  name?: string
  /** Valor que se envía en el formulario si está marcada. */
  value?: string
  /** Se ejecuta al marcarla o desmarcarla, con ratón, toque o Espacio. */
  onChange?: (marcada: boolean) => void
}

/** Activa o desactiva una opción que no depende de otras. Para elegir una entre varias, usa Botón de opción. */
export function Casilla({ etiqueta, textoError, isInvalid = false, ...props }: CasillaProps) {
  return (
    <CheckboxField {...props} isInvalid={isInvalid} className="casilla">
      <CheckboxButton className="casilla__boton">
        {({ isSelected, isIndeterminate }) => (
          <>
            <span className="casilla__caja" aria-hidden="true">
              {isIndeterminate ? <IconoMenos /> : isSelected ? <IconoCorrecto /> : null}
            </span>
            {etiqueta}
          </>
        )}
      </CheckboxButton>
      {textoError && <FieldError className="casilla__error">{textoError}</FieldError>}
    </CheckboxField>
  )
}
