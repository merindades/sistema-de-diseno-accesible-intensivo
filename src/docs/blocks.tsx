/*
 * Bloques visuales de las páginas de Fundamentos.
 * Leen los valores en vivo de src/tokens/tokens.css: si cambian los tokens,
 * la documentación (colores, hex, medidas y contrastes) cambia sola.
 */
import type { ReactNode } from 'react'
import { Unstyled } from '@storybook/addon-docs/blocks'
import {
  cssVar,
  espacios,
  estilosTexto,
  gruposRoles,
  paleta,
  type Rol,
  type TipoContraste,
} from './fundamentos'
import './blocks.css'

/* ───────────── Utilidades ───────────── */

/** Lee el valor calculado de una variable CSS (ya resuelta si apunta a otra). */
function leerToken(variable: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
}

/** Devuelve la función que lee tokens (tokens.css ya está cargado en preview.tsx). */
function useTokens() {
  return leerToken
}

function aHex(color: string): string {
  if (color.startsWith('#')) return color.toUpperCase()
  const m = color.match(/\d+(\.\d+)?/g)
  if (!m) return color
  return (
    '#' +
    m
      .slice(0, 3)
      .map((n) => Math.round(Number(n)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contraste WCAG entre dos colores hex. */
function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

const formatoRatio = (n: number) => `${n.toFixed(1).replace('.', ',')}:1`

const umbral: Record<Exclude<TipoContraste, 'fondo'>, { minimo: number; texto: string }> = {
  texto: { minimo: 4.5, texto: 'AA texto · mínimo 4,5:1' },
  'no-texto': { minimo: 3, texto: 'AA no textual · mínimo 3:1' },
}

function Codigo({ children }: { children: ReactNode }) {
  return <code className="fd-codigo">{children}</code>
}

/* ───────────── Color ───────────── */

/** Mapa hex → nombre de Paleta, para saber a qué color apunta cada rol. */
function usePaletaPorHex() {
  const token = useTokens()
  const mapa = new Map<string, string>()
  for (const nombre of paleta) {
    const valor = token(cssVar(nombre))
    if (valor) mapa.set(aHex(valor), nombre)
  }
  return { token, mapa }
}

export function Paleta() {
  const { token } = usePaletaPorHex()
  const rolesPorColor = new Map<string, string[]>()
  for (const grupo of gruposRoles)
    for (const rol of grupo.roles) {
      const hex = aHex(token(cssVar(rol.nombre)))
      rolesPorColor.set(hex, [...(rolesPorColor.get(hex) ?? []), rol.nombre])
    }

  return (
    <Unstyled>
      <div className="fd-paleta">
        {paleta.map((nombre) => {
          const hex = aHex(token(cssVar(nombre)))
          const roles = rolesPorColor.get(hex) ?? []
          return (
            <figure key={nombre} className="fd-paleta__item">
              <div className="fd-paleta__muestra" style={{ background: `var(${cssVar(nombre)})` }} />
              <figcaption>
                <strong>{nombre}</strong>
                <span className="fd-secundario">
                  {hex} · <Codigo>{cssVar(nombre)}</Codigo>
                </span>
                <span className={roles.length ? 'fd-terciario' : 'fd-aviso-texto'}>
                  {roles.length ? `Roles: ${roles.join(', ')}` : 'Ningún rol lo usa'}
                </span>
              </figcaption>
            </figure>
          )
        })}
      </div>
    </Unstyled>
  )
}

function Contraste({ rol, color, token }: { rol: Rol; color: string; token: (v: string) => string }) {
  if (rol.tipo === 'fondo' || !color) return null
  const { minimo, texto } = umbral[rol.tipo]
  return (
    <ul className="fd-contrastes">
      {rol.sobre.map((fondo) => {
        const hexFondo = aHex(token(cssVar(fondo)))
        if (!hexFondo.startsWith('#')) return null
        const ratio = contraste(color, hexFondo)
        const cumple = ratio >= minimo
        return (
          <li key={fondo} className={cumple ? 'fd-cumple' : 'fd-no-cumple'}>
            <span aria-hidden="true">{cumple ? '✓' : '✕'}</span> {formatoRatio(ratio)} sobre {fondo}
            <span className="fd-terciario"> · {cumple ? 'cumple' : 'no cumple'} {texto}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function Roles() {
  const { token, mapa } = usePaletaPorHex()
  return (
    <Unstyled>
      {gruposRoles.map((grupo) => (
        <section key={grupo.titulo} className="fd-grupo">
          <h3 className="text-titulo-2">{grupo.titulo}</h3>
          <div className="fd-rejilla">
            {grupo.roles.map((rol) => {
              const hex = aHex(token(cssVar(rol.nombre)))
              return (
                <article key={rol.nombre} className="fd-rol">
                  <div className="fd-rol__muestra" style={{ background: `var(${cssVar(rol.nombre)})` }} />
                  <h4 className="fd-rol__nombre">{rol.nombre}</h4>
                  <p className="fd-secundario">
                    Paleta: {mapa.get(hex) ?? '—'} · {hex}
                    <br />
                    <Codigo>var({cssVar(rol.nombre)})</Codigo>
                  </p>
                  <p>{rol.uso}</p>
                  <p className="fd-terciario">En Figma: {rol.descripcion}</p>
                  <Contraste rol={rol} color={hex} token={token} />
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </Unstyled>
  )
}

/* ───────────── Tipografía ───────────── */

export function EstilosTexto() {
  return (
    <Unstyled>
      <div className="fd-estilos">
        {estilosTexto.map((estilo) => (
          <article key={estilo.clave} className="fd-estilo">
            <div className="fd-estilo__datos">
              <h4 className="fd-rol__nombre">{estilo.nombre}</h4>
              <p className="fd-secundario">{estilo.especificacion}</p>
              <p className="fd-secundario">{estilo.uso}</p>
              <p className="fd-terciario">
                <Codigo>.text-{estilo.clave}</Codigo> · <Codigo>var(--text-{estilo.clave})</Codigo>
                <br />
                Tamaño: <Codigo>{cssVar(estilo.tamano)}</Codigo>
              </p>
            </div>
            <p className={`fd-estilo__muestra text-${estilo.clave}`}>{estilo.muestra}</p>
          </article>
        ))}
      </div>
    </Unstyled>
  )
}

/* ───────────── Espacio y forma ───────────── */

export function EscalaEspacio() {
  const token = useTokens()
  return (
    <Unstyled>
      <ul className="fd-escala">
        {espacios.map((nombre) => {
          const valor = token(cssVar(nombre))
          const px = valor ? parseFloat(valor) * 16 : 0
          return (
            <li key={nombre} className="fd-escala__fila">
              <span className="fd-escala__nombre">{nombre}</span>
              <span className="fd-secundario">
                {px} px · {valor}
              </span>
              <Codigo>var({cssVar(nombre)})</Codigo>
              <span className="fd-escala__barra" style={{ width: `var(${cssVar(nombre)})` }} />
            </li>
          )
        })}
      </ul>
    </Unstyled>
  )
}

const radios = [
  { nombre: 'radius/control', uso: 'Botones, campos y avisos.' },
  { nombre: 'radius/card', uso: 'Tarjetas y diálogos.' },
]

export function Radios() {
  const token = useTokens()
  return (
    <Unstyled>
      <div className="fd-rejilla">
        {radios.map((radio) => (
          <article key={radio.nombre} className="fd-forma">
            <div className="fd-forma__radio" style={{ borderRadius: `var(${cssVar(radio.nombre)})` }} />
            <div>
              <h4 className="fd-rol__nombre">
                {radio.nombre} · {token(cssVar(radio.nombre))}
              </h4>
              <p className="fd-secundario">{radio.uso}</p>
              <Codigo>var({cssVar(radio.nombre)})</Codigo>
            </div>
          </article>
        ))}
      </div>
    </Unstyled>
  )
}

export function Foco() {
  const token = useTokens()
  return (
    <Unstyled>
      <div className="fd-rejilla">
        <article className="fd-forma fd-forma--columna">
          <div className="fd-foco__muestras">
            <span className="fd-boton-demo fd-boton-demo--foco">Añadir</span>
            <button type="button" className="fd-boton-demo">
              Pulsa Tab
            </button>
          </div>
          <div>
            <h4 className="fd-rol__nombre">focus/width · {token('--focus-width')}</h4>
            <p className="fd-secundario">
              El anillo usa <Codigo>color/focus</Codigo> y se separa {token('--focus-offset')} del control (
              <Codigo>focus/offset</Codigo>). No se quita nunca.
            </p>
            <p className="fd-terciario">
              A la izquierda, el anillo dibujado; a la derecha, un botón real: llega a él con el tabulador.
            </p>
          </div>
        </article>
        <article className="fd-forma fd-forma--columna">
          <div className="fd-objetivo" />
          <div>
            <h4 className="fd-rol__nombre">target/min · {token('--target-min')} × {token('--target-min')}</h4>
            <p className="fd-secundario">
              Ningún control que se pueda pulsar mide menos, aunque el icono sea de 24 px.
            </p>
          </div>
        </article>
      </div>
    </Unstyled>
  )
}

export function OtrasMedidas() {
  const token = useTokens()
  return (
    <Unstyled>
      <div className="fd-rejilla">
        <article className="fd-forma fd-forma--columna">
          <div className="fd-foco__muestras">
            <span className="fd-boton-demo">Activo</span>
            <span className="fd-boton-demo fd-boton-demo--desactivado">Desactivado</span>
          </div>
          <div>
            <h4 className="fd-rol__nombre">opacity/disabled · {token('--opacity-disabled')}</h4>
            <p className="fd-secundario">
              Opacidad de un control desactivado (40 % en Figma). Un control desactivado no necesita cumplir el
              contraste mínimo (WCAG 1.4.3).
            </p>
          </div>
        </article>
        <article className="fd-forma fd-forma--columna">
          <div className="fd-borde-demo" />
          <div>
            <h4 className="fd-rol__nombre">border/width · {token('--border-width')}</h4>
            <p className="fd-secundario">Grosor del borde de los controles (caja de la casilla, campos).</p>
          </div>
        </article>
      </div>
    </Unstyled>
  )
}

/* ───────────── Introducción ───────────── */

export function Portada() {
  return (
    <Unstyled>
      <header className="fd-portada">
        <p className="fd-portada__etiqueta">
          <span className="fd-portada__punto" aria-hidden="true" /> Tienda de arte en línea
        </p>
        <span className="fd-portada__linea" aria-hidden="true" />
        <h1 className="text-portada">Arte Norte</h1>
        <p className="fd-portada__subtitulo text-titulo-2">Sistema de diseño</p>
        <p className="fd-secundario">Componentes accesibles sobre React Aria · Tokens · Pantallas</p>
        <p className="fd-terciario">Versión 1.0 · diciembre 2026 · Curso WeAAAre</p>
      </header>
    </Unstyled>
  )
}
