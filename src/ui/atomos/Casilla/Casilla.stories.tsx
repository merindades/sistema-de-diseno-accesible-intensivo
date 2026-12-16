import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { Casilla } from './Casilla'

const meta = preview.meta({
  title: 'Arte Norte/Átomos/Casilla',
  component: Casilla,
  parameters: { layout: 'centered' },
  args: { etiqueta: 'Es para regalo', onChange: fn() },
})

const ERROR = { isInvalid: true, textoError: 'Marca la casilla para continuar' }

/**
 * Pone fijo el anillo de foco, como en la variante Foco de Figma.
 * Con el foco real, el anillo desaparece al pulsar fuera de la historia.
 * `autoplay` hace que también se vea en la página de documentación.
 */
const foco = {
  parameters: { docs: { story: { autoplay: true } } },
  play: async ({ canvas }: { canvas: { getByText: (t: string) => HTMLElement } }) => {
    canvas.getByText('Es para regalo').closest('label')?.setAttribute('data-focus-visible', 'true')
  },
}

/* ───────────── Variantes de Figma: Marca × Estado ───────────── */

export const SinMarcar = meta.story({ name: 'Sin marcar' })

export const SinMarcarFoco = meta.story({ name: 'Sin marcar, foco', ...foco })

export const SinMarcarDesactivada = meta.story({
  name: 'Sin marcar, desactivada',
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' })
    await expect(casilla).toBeDisabled()
    await userEvent.tab()
    await expect(casilla).not.toHaveFocus()
  },
})

export const SinMarcarError = meta.story({
  name: 'Sin marcar, error',
  args: ERROR,
  play: async ({ canvas }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' })
    await expect(casilla).toBeInvalid()
    // El texto de error se lee después del nombre: no basta con el borde rojo
    await expect(casilla).toHaveAccessibleDescription('Marca la casilla para continuar')
    await expect(canvas.getByText('Marca la casilla para continuar')).toBeVisible()
  },
})

export const Marcada = meta.story({ args: { defaultSelected: true } })

export const MarcadaFoco = meta.story({ name: 'Marcada, foco', args: { defaultSelected: true }, ...foco })

export const MarcadaDesactivada = meta.story({
  name: 'Marcada, desactivada',
  args: { defaultSelected: true, isDisabled: true },
})

export const MarcadaError = meta.story({ name: 'Marcada, error', args: { defaultSelected: true, ...ERROR } })

export const Indeterminada = meta.story({
  args: { isIndeterminate: true },
  play: async ({ canvas }) => {
    // aria-checked="mixed": el lector anuncia «marcada parcialmente»
    await expect(canvas.getByRole('checkbox', { name: 'Es para regalo' })).toBePartiallyChecked()
  },
})

export const IndeterminadaFoco = meta.story({
  name: 'Indeterminada, foco',
  args: { isIndeterminate: true },
  ...foco,
})

export const IndeterminadaDesactivada = meta.story({
  name: 'Indeterminada, desactivada',
  args: { isIndeterminate: true, isDisabled: true },
})

export const IndeterminadaError = meta.story({
  name: 'Indeterminada, error',
  args: { isIndeterminate: true, ...ERROR },
})

/* ───────────── Pruebas de accesibilidad (ficha: teclado y ARIA) ───────────── */

export const NombreAccesible = meta.story({
  name: 'Nombre accesible',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Es para regalo' })).toBeInTheDocument()
  },
})

export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  play: async ({ canvas, canvasElement }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' })
    await userEvent.tab()
    await expect(casilla).toHaveFocus()
    // El anillo de foco se ve de verdad: contorno sólido alrededor de la caja
    const caja = canvasElement.querySelector('.casilla__caja') as HTMLElement
    await expect(getComputedStyle(caja).outlineStyle).toBe('solid')
  },
})

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ args, canvas }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' })
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(casilla).toBeChecked()
    await expect(args.onChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard(' ')
    await expect(casilla).not.toBeChecked()
    await expect(args.onChange).toHaveBeenLastCalledWith(false)
  },
})

export const PulsarEtiqueta = meta.story({
  name: 'Pulsar la etiqueta',
  play: async ({ canvas }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' })
    const etiqueta = canvas.getByText('Es para regalo')
    await expect(etiqueta.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    await userEvent.click(etiqueta)
    await expect(casilla).toBeChecked()
  },
})

/* ───────────── Ejemplos de uso (solo en la documentación) ───────────── */

export const UsoHaz = meta.story({
  name: 'Uso: haz',
  tags: ['!dev'],
  args: { defaultSelected: true },
})

export const UsoNoHagas = meta.story({
  name: 'Uso: no hagas',
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Casilla etiqueta="Envío estándar" defaultSelected />
      <Casilla etiqueta="Envío urgente" />
    </div>
  ),
})
