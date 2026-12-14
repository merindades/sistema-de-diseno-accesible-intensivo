import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { IconoCerrar, IconoPapelera } from '../Icono'
import { Boton } from './Boton'

const meta = preview.meta({
  title: 'Arte Norte/Átomos/Botón',
  component: Boton,
  parameters: { layout: 'centered' },
  args: { texto: 'Pagar', onPress: fn() },
  argTypes: {
    variante: { control: 'inline-radio', options: ['principal', 'secundario', 'peligro'] },
    icono: {
      control: 'inline-radio',
      options: ['Papelera', 'Cerrar'],
      mapping: { Papelera: <IconoPapelera />, Cerrar: <IconoCerrar /> },
    },
  },
})

export const Principal = meta.story({ args: { variante: 'principal' } })

export const Secundario = meta.story({ args: { variante: 'secundario', texto: 'Seguir comprando' } })

export const Peligro = meta.story({ args: { variante: 'peligro', texto: 'Quitar' } })

export const ConIcono = meta.story({
  name: 'Con icono',
  args: { variante: 'secundario', texto: 'Quitar', mostrarIcono: true },
})

export const PeligroConIcono = meta.story({
  name: 'Peligro con icono',
  args: { variante: 'peligro', texto: 'Quitar', mostrarIcono: true },
})

export const SoloIcono = meta.story({
  name: 'Solo icono',
  args: {
    variante: 'secundario',
    texto: 'Cerrar',
    mostrarTexto: false,
    mostrarIcono: true,
    icono: <IconoCerrar />,
  },
  play: async ({ canvas }) => {
    // Sin texto visible, sigue teniendo nombre
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toBeVisible()
  },
})

// Muestra fija del anillo: con el foco real, desaparece al pulsar fuera de la historia
export const Foco = meta.story({
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Pagar' }).setAttribute('data-focus-visible', 'true')
  },
})

export const Teclado = meta.story({
  play: async ({ args, canvas }) => {
    const boton = canvas.getByRole('button', { name: 'Pagar' })
    await userEvent.tab()
    await expect(boton).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onPress).toHaveBeenCalledTimes(2)
  },
})

export const Desactivado = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', { name: 'Pagar' })
    await expect(boton).toBeDisabled()
    await userEvent.tab()
    await expect(boton).not.toHaveFocus()
  },
})

export const SecundarioDesactivado = meta.story({
  name: 'Secundario desactivado',
  args: { variante: 'secundario', texto: 'Seguir comprando', isDisabled: true },
})

export const PeligroDesactivado = meta.story({
  name: 'Peligro desactivado',
  args: { variante: 'peligro', texto: 'Quitar', isDisabled: true },
})
