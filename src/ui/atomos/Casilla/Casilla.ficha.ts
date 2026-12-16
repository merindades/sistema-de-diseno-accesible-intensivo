import type { Ficha } from '../../../docs/componente/ficha'

/*
 * Ficha de Casilla en código. Se escribió ANTES que el componente, a partir de:
 * - Figma, página ↳ Casilla (ficha y maestro).
 * - APG, patrón Checkbox: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
 * - React Aria 1.23 instalado: CheckboxField + CheckboxButton (Checkbox está obsoleto).
 */
export const ficha: Ficha = {
  nombre: 'Casilla',
  descripcion: 'Activa o desactiva una opción que no depende de otras, como «Es para regalo».',
  estado: 'Estable · 1.0',
  figma: {
    pagina: '↳ Casilla',
    url: 'https://www.figma.com/design/KrAoZgQNefWrEZzmOmqxUr/?node-id=286-44',
  },
  codigo: {
    nombre: 'Casilla',
    titulo: 'Arte Norte/Átomos/Casilla',
    base: { nombre: 'CheckboxField', url: 'https://react-aria.adobe.com/Checkbox' },
  },
  variantes: [
    { figma: 'Marca=Sin marcar, Estado=Normal', historia: 'SinMarcar' },
    { figma: 'Marca=Sin marcar, Estado=Foco', historia: 'SinMarcarFoco' },
    { figma: 'Marca=Sin marcar, Estado=Desactivada', historia: 'SinMarcarDesactivada' },
    { figma: 'Marca=Sin marcar, Estado=Error', historia: 'SinMarcarError' },
    { figma: 'Marca=Marcada, Estado=Normal', historia: 'Marcada' },
    { figma: 'Marca=Marcada, Estado=Foco', historia: 'MarcadaFoco' },
    { figma: 'Marca=Marcada, Estado=Desactivada', historia: 'MarcadaDesactivada' },
    { figma: 'Marca=Marcada, Estado=Error', historia: 'MarcadaError' },
    { figma: 'Marca=Indeterminada, Estado=Normal', historia: 'Indeterminada' },
    { figma: 'Marca=Indeterminada, Estado=Foco', historia: 'IndeterminadaFoco' },
    { figma: 'Marca=Indeterminada, Estado=Desactivada', historia: 'IndeterminadaDesactivada' },
    { figma: 'Marca=Indeterminada, Estado=Error', historia: 'IndeterminadaError' },
  ],
  anatomia: [
    { parte: 'Caja', texto: '24 × 24 px dentro de una zona de 44 px de alto. Marcada, lleva la marca; indeterminada, un guion.' },
    { parte: 'Etiqueta', texto: 'Es el nombre accesible. Pulsarla también marca la casilla.' },
    { parte: 'Texto de error', texto: 'Solo en el estado Error. Explica qué falta; el color no basta.' },
  ],
  tokens: [
    { token: 'color/background/page', para: 'Fondo de la caja sin marcar.' },
    { token: 'color/border', para: 'Borde de la caja sin marcar.' },
    { token: 'color/action', para: 'Fondo de la caja marcada o indeterminada.' },
    { token: 'color/text/primary', para: 'Etiqueta y borde de la caja marcada.' },
    { token: 'color/on-action', para: 'Marca y guion.' },
    { token: 'color/error', para: 'Borde de la caja y texto de error.' },
    { token: 'color/focus', para: 'Anillo de foco.' },
    { token: 'text/cuerpo', para: 'Etiqueta (estilo Cuerpo de Figma).' },
    { token: 'text/pequeno', para: 'Texto de error (estilo Pequeño de Figma).' },
    { token: 'border/width', para: 'Grosor del borde de la caja.' },
    { token: 'radius/control', para: 'Esquinas de la caja.' },
    { token: 'space/2', para: 'Separación entre caja y etiqueta.' },
    { token: 'space/4', para: 'Tamaño de la caja.' },
    { token: 'target/min', para: 'Alto mínimo de la zona que se pulsa.' },
    { token: 'focus/width', para: 'Grosor del anillo de foco.' },
    { token: 'focus/offset', para: 'Separación entre la caja y el anillo.' },
    { token: 'opacity/disabled', para: 'Casilla desactivada.' },
  ],
  uso: {
    haz: 'Úsala para una opción que se activa o no, sin depender de otras.',
    noHagas: 'No la uses para elegir una entre varias opciones: para eso son los botones de opción.',
  },
  accesibilidad: {
    patron: { nombre: 'Checkbox', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
    nombre: 'La etiqueta visible: «Es para regalo». Pulsar la etiqueta también marca la casilla.',
    teclado: [
      { tecla: 'Tab', accion: 'Lleva el foco a la casilla. Si está desactivada, la salta.', historia: 'TecladoTab' },
      { tecla: 'Espacio', accion: 'La marca o la desmarca.', historia: 'TecladoEspacio' },
    ],
    aria: [
      { atributo: 'role="checkbox"', cuando: 'Siempre. Es un input type="checkbox" nativo, oculto a la vista.', historia: 'NombreAccesible' },
      { atributo: 'nombre accesible', cuando: 'Siempre: es el texto de la etiqueta.', historia: 'NombreAccesible' },
      { atributo: 'aria-checked="true" / "false"', cuando: 'Marcada o sin marcar. El input nativo lo da con checked.', historia: 'TecladoEspacio' },
      { atributo: 'aria-checked="mixed"', cuando: 'Indeterminada. El input nativo lo da con indeterminate.', historia: 'Indeterminada' },
      { atributo: 'aria-invalid="true"', cuando: 'En el estado Error.', historia: 'SinMarcarError' },
      { atributo: 'aria-describedby', cuando: 'En el estado Error: une la casilla con el texto de error, que se lee después del nombre.', historia: 'SinMarcarError' },
      { atributo: '<label>', cuando: 'Siempre: pulsar la etiqueta marca la casilla, y la zona que se pulsa mide 44 px de alto.', historia: 'PulsarEtiqueta' },
      { atributo: 'disabled', cuando: 'Desactivada: no recibe foco ni se puede marcar.', historia: 'SinMarcarDesactivada' },
    ],
    diferencias: [
      {
        tema: 'Estado indeterminado',
        apg: 'En una casilla de tres estados, Espacio pasa también por el estado intermedio.',
        reactAria:
          'El guion solo lo pone y lo quita quien usa la casilla (isIndeterminate). Espacio cambia la marca, pero el guion no desaparece hasta que se quita isIndeterminate. Sirve para una casilla «Todo» que resume un grupo.',
      },
    ],
    manual: [
      'Con VoiceOver (Cmd + F5), llega con Tab: debe leer «Es para regalo, casilla, no marcada».',
      'Pulsa Espacio: debe leer «marcada».',
      'En Error, debe leer también el texto de error después del nombre.',
      'Indeterminada: debe leer «marcada parcialmente» o «mixta».',
      'Con el zoom del navegador al 200 %, la etiqueta y el error se leen enteros y no se pisan.',
      'En el modo de contraste alto de Windows, la caja y la marca se siguen viendo.',
    ],
  },
  propiedades: [
    { figma: 'Etiqueta', codigo: 'etiqueta' },
    { figma: 'Texto de error', codigo: 'textoError' },
    { figma: 'Marca: Sin marcar, Marcada', codigo: 'isSelected (o defaultSelected)' },
    { figma: 'Marca: Indeterminada', codigo: 'isIndeterminate' },
    { figma: 'Estado: Desactivada', codigo: 'isDisabled' },
    { figma: 'Estado: Error', codigo: 'isInvalid, con textoError' },
    { figma: 'Estado: Foco', codigo: 'Automático' },
  ],
}
