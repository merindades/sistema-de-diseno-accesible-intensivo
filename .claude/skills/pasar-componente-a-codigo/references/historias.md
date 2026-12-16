# Historias

Formato CSF con fábricas, como el resto del proyecto: `preview.meta({ … })` y `meta.story({ … })`. Modelo: `src/ui/atomos/Casilla/Casilla.stories.tsx`.

```tsx
import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { Casilla } from './Casilla'

const meta = preview.meta({
  title: 'Arte Norte/Átomos/Casilla', // el mismo que codigo.titulo en la ficha
  component: Casilla,
  parameters: { layout: 'centered' },
  args: { etiqueta: 'Es para regalo', onChange: fn() }, // textos reales de Figma
})
```

## 1. Una historia por variante de Figma

- Una por cada combinación del maestro, en el orden de Figma. Las mismas que `variantes` en la ficha.
- Export en UpperCamelCase y `name` legible: `export const MarcadaError = meta.story({ name: 'Marcada, error', … })`.
- La variante se consigue con `args`. Si Figma tiene estados que no se pueden pedir con props (Foco, Sobre), se fuerzan con el atributo de React Aria en `play` y `autoplay`, para que también se vean en la documentación:

```tsx
const foco = {
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas }) => {
    canvas.getByText('Es para regalo').closest('label')?.setAttribute('data-focus-visible', 'true')
  },
}
export const MarcadaFoco = meta.story({ name: 'Marcada, foco', args: { defaultSelected: true }, ...foco })
```

- Usa `defaultSelected`, `defaultValue`… en vez de las versiones controladas, para que la historia se pueda tocar.

## 2. Una prueba por cada línea de la ficha

Cada tecla de `teclado` y cada línea de `aria` nombra una historia. Esa historia tiene un `play` que **lo comprueba**. Si la variante ya existe, la prueba puede ir en ella: por ejemplo, `SinMarcarError` comprueba `aria-invalid`. Si no, se crea una historia de prueba: `TecladoEspacio`, `NombreAccesible`.

Reglas de `play`:

- Busca siempre por rol y nombre: `canvas.getByRole('checkbox', { name: 'Es para regalo' })`. Si no lo encuentra, el nombre accesible está mal. Nunca por clase ni `data-testid`.
- Pon `await` en cada `userEvent` y en cada `expect`, para que se vean en el panel Interactions.
- Llega con el teclado de verdad: `await userEvent.tab()` y después `userEvent.keyboard(…)`. No llames a `.focus()`.
- Comprueba el efecto, no solo que no falla: estado ARIA, foco y llamada a la función.

| Para probar | Cómo |
|---|---|
| Nombre accesible | `getByRole(rol, { name })` |
| Tab lleva el foco | `await userEvent.tab()` y `expect(el).toHaveFocus()` |
| El anillo de foco se ve | Después del Tab, `getComputedStyle(pieza).outlineStyle` es `'solid'` |
| Una tecla | `await userEvent.keyboard(' ')` (Espacio), `'{Enter}'`, `'{ArrowDown}'`, `'{Home}'`, `'{Escape}'` |
| Marcado, pulsado, expandido | `toBeChecked()`, `toBePartiallyChecked()`, `toHaveAttribute('aria-expanded', 'true')` |
| Error | `toBeInvalid()` y `toHaveAccessibleDescription('texto de error')` |
| Desactivado | `toBeDisabled()`, y después de `tab()`, `not.toHaveFocus()` |
| Zona de pulsación | `getBoundingClientRect().height` mayor o igual que 44 |
| Llamadas | `args.onChange` creado con `fn()`, y `toHaveBeenLastCalledWith(…)` |

## 3. Ejemplos de Uso

Las historias de «Haz» y «No hagas» llevan `tags: ['!dev']`: salen en la documentación, pero no en el menú. Se llaman `UsoHaz` y `UsoNoHagas`.

## Lo que no se hace

- Rebajar `parameters.a11y.test` o desactivar reglas de axe en una historia.
- Historias que solo repiten otra con otro texto.
- Escribir a mano en la historia algo que debería hacer el componente, como un `aria-label` para que pase la prueba.
