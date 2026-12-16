/*
 * Bloques de las páginas de documentación de las componentes.
 * Todas las páginas los usan en el mismo orden, para que se lean igual.
 * Los datos salen de la ficha de cada componente (Nombre.ficha.ts): lo que se
 * documenta es lo mismo que comprueban las pruebas.
 */
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { Story, Unstyled } from '@storybook/addon-docs/blocks'
import type { Ficha } from './ficha'
import './bloques.css'

// Lo que acepta <Story of={…} />: una historia importada de Nombre.stories.tsx.
type HistoriaImportada = ComponentProps<typeof Story>['of']

/* ───────────── Utilidades ───────────── */

/** Igual que Storybook: «Arte Norte/Átomos/Casilla» → «arte-norte-átomos-casilla». */
function aId(texto: string): string {
  return texto
    .toLowerCase()
    .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/** «TecladoEspacio» → «teclado-espacio», como hace Storybook con el nombre del export. */
function exportAId(nombre: string): string {
  return aId(nombre.replace(/([a-z0-9])([A-Z])/g, '$1-$2'))
}

/** Enlace a una historia. Abre la historia en Storybook, fuera de esta página. */
function EnlaceHistoria({ ficha, historia }: { ficha: Ficha; historia: string }) {
  const href = `/?path=/story/${aId(ficha.codigo.titulo)}--${exportAId(historia)}`
  return (
    <a className="fc-historia" href={href} target="_top">
      <span aria-hidden="true">✓</span> {historia.replace(/([a-z])([A-Z])/g, '$1 $2')}
    </a>
  )
}

function Codigo({ children }: { children: ReactNode }) {
  return <code className="fc-codigo">{children}</code>
}

function Tecla({ children }: { children: ReactNode }) {
  return <kbd className="fc-tecla">{children}</kbd>
}

const cssVar = (token: string) => `--${token.replace(/\//g, '-')}`

/* ───────────── Cabecera ───────────── */

/** Estado, para qué sirve y enlaces a Figma, la APG y React Aria. Va justo debajo del título. */
export function Resumen({ ficha }: { ficha: Ficha }) {
  const estable = ficha.estado.startsWith('Estable')
  const { patron } = ficha.accesibilidad
  return (
    <Unstyled>
      <div className="fc-resumen">
        <p className="fc-resumen__descripcion">{ficha.descripcion}</p>
        <ul className="fc-resumen__datos">
          <li className={estable ? 'fc-chip fc-chip--estable' : 'fc-chip'}>{ficha.estado}</li>
          <li>
            <a href={ficha.figma.url}>Figma: {ficha.figma.pagina}</a>
          </li>
          <li>
            {patron ? <a href={patron.url}>APG: {patron.nombre}</a> : <span>APG: sin patrón propio</span>}
          </li>
          <li>
            <a href={ficha.codigo.base.url}>React Aria: {ficha.codigo.base.nombre}</a>
          </li>
        </ul>
      </div>
    </Unstyled>
  )
}

/* ───────────── Variantes ───────────── */

/**
 * Matriz de variantes, como la de Figma: una fila por valor de un eje y una
 * columna por estado. Cada celda es una historia real.
 */
export function Matriz({
  columnas,
  filas,
}: {
  columnas: string[]
  filas: { nombre: string; historias: HistoriaImportada[] }[]
}) {
  return (
    <Unstyled>
      <div className="fc-matriz" style={{ '--fc-columnas': columnas.length } as CSSProperties}>
        <span />
        {columnas.map((c) => (
          <span key={c} className="fc-matriz__columna">
            {c}
          </span>
        ))}
        {filas.map((fila) => (
          <div key={fila.nombre} className="fc-matriz__fila">
            <span className="fc-matriz__nombre">{fila.nombre}</span>
            {fila.historias.map((h, i) => (
              <div key={i} className="fc-matriz__celda">
                <Story of={h} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Unstyled>
  )
}

/* ───────────── Anatomía ───────────── */

/** Lista numerada de partes, junto a un ejemplo. */
export function Anatomia({ ficha, children }: { ficha: Ficha; children: ReactNode }) {
  return (
    <Unstyled>
      <div className="fc-anatomia">
        <div className="fc-lienzo">{children}</div>
        <ol className="fc-partes">
          {ficha.anatomia.map((p, i) => (
            <li key={p.parte}>
              <span className="fc-numero" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <strong>{p.parte}</strong>
                <p className="fc-secundario">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Unstyled>
  )
}

/* ───────────── Tokens ───────────── */

/** Tokens que usa la componente, con su muestra. Los colores se leen en vivo de tokens.css. */
export function Tokens({ ficha }: { ficha: Ficha }) {
  const leer = (t: string) => getComputedStyle(document.documentElement).getPropertyValue(cssVar(t)).trim()
  return (
    <Unstyled>
      <ul className="fc-tokens">
        {ficha.tokens.map(({ token, para }) => {
          const esColor = token.startsWith('color/')
          return (
            <li key={token} className="fc-token">
              {esColor ? (
                <span className="fc-token__muestra" style={{ background: `var(${cssVar(token)})` }} />
              ) : token.startsWith('text/') ? (
                <span className="fc-token__valor" style={{ font: `var(${cssVar(token)})` }}>
                  Aa
                </span>
              ) : (
                <span className="fc-token__valor">{leer(token)}</span>
              )}
              <div>
                <strong>{token}</strong>
                <p className="fc-secundario">{para}</p>
                <Codigo>var({cssVar(token)})</Codigo>
              </div>
            </li>
          )
        })}
      </ul>
    </Unstyled>
  )
}

/* ───────────── Uso ───────────── */

/** «Haz» y «No hagas», cada uno con su ejemplo real. */
export function Uso({ ficha, haz, noHagas }: { ficha: Ficha; haz: ReactNode; noHagas: ReactNode }) {
  return (
    <Unstyled>
      <div className="fc-uso">
        {[
          { titulo: 'Haz', texto: ficha.uso.haz, ejemplo: haz, clase: 'fc-uso__tarjeta--haz', icono: '✓' },
          { titulo: 'No hagas', texto: ficha.uso.noHagas, ejemplo: noHagas, clase: 'fc-uso__tarjeta--no', icono: '!' },
        ].map((t) => (
          <section key={t.titulo} className={`fc-uso__tarjeta ${t.clase}`} aria-label={t.titulo}>
            <div className="fc-uso__ejemplo">{t.ejemplo}</div>
            <div className="fc-uso__texto">
              <p className="fc-uso__titulo">
                <span aria-hidden="true">{t.icono}</span> {t.titulo}
              </p>
              <p>{t.texto}</p>
            </div>
          </section>
        ))}
      </div>
    </Unstyled>
  )
}

/* ───────────── Accesibilidad ───────────── */

/** Patrón de la APG y nombre accesible. */
export function Patron({ ficha }: { ficha: Ficha }) {
  const { patron, sinPatron, nombre } = ficha.accesibilidad
  return (
    <Unstyled>
      <div className="fc-tarjetas">
        <section className="fc-tarjeta" aria-label="Patrón de la APG">
          <p className="fc-tarjeta__titulo">Patrón de la APG</p>
          {patron ? (
            <p>
              Sigue el patrón <a href={patron.url}>{patron.nombre}</a> de la guía de prácticas de ARIA (APG) del W3C.
            </p>
          ) : (
            <p>{sinPatron}</p>
          )}
        </section>
        <section className="fc-tarjeta" aria-label="Nombre accesible">
          <p className="fc-tarjeta__titulo">Nombre accesible</p>
          <p>{nombre}</p>
        </section>
      </div>
    </Unstyled>
  )
}

/** Teclas de la APG, qué hace cada una y la historia que lo comprueba. */
export function Teclado({ ficha }: { ficha: Ficha }) {
  return (
    <Unstyled>
      <table className="fc-tabla">
        <thead>
          <tr>
            <th scope="col">Tecla</th>
            <th scope="col">Qué hace</th>
            <th scope="col">Lo comprueba</th>
          </tr>
        </thead>
        <tbody>
          {ficha.accesibilidad.teclado.map((t) => (
            <tr key={t.tecla}>
              <td>
                {t.tecla.split(' + ').map((k, i) => (
                  <span key={k}>
                    {i > 0 && ' + '}
                    <Tecla>{k}</Tecla>
                  </span>
                ))}
              </td>
              <td>{t.accion}</td>
              <td>
                <EnlaceHistoria ficha={ficha} historia={t.historia} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Unstyled>
  )
}

/** Roles, estados y propiedades de la APG, y la historia que comprueba cada uno. */
export function Aria({ ficha }: { ficha: Ficha }) {
  return (
    <Unstyled>
      <table className="fc-tabla">
        <thead>
          <tr>
            <th scope="col">Rol, estado o propiedad</th>
            <th scope="col">Cuándo</th>
            <th scope="col">Lo comprueba</th>
          </tr>
        </thead>
        <tbody>
          {ficha.accesibilidad.aria.map((a) => (
            <tr key={a.atributo + a.cuando}>
              <td>
                <Codigo>{a.atributo}</Codigo>
              </td>
              <td>{a.cuando}</td>
              <td>
                <EnlaceHistoria ficha={ficha} historia={a.historia} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Unstyled>
  )
}

/** Diferencias entre la APG y React Aria. Manda React Aria; aquí queda explicado. */
export function Diferencias({ ficha }: { ficha: Ficha }) {
  const { diferencias } = ficha.accesibilidad
  if (!diferencias.length) {
    return (
      <Unstyled>
        <p className="fc-secundario">React Aria hace lo mismo que la APG en esta componente.</p>
      </Unstyled>
    )
  }
  return (
    <Unstyled>
      <table className="fc-tabla">
        <thead>
          <tr>
            <th scope="col">Tema</th>
            <th scope="col">La APG</th>
            <th scope="col">React Aria (lo que usamos)</th>
          </tr>
        </thead>
        <tbody>
          {diferencias.map((d) => (
            <tr key={d.tema}>
              <td>{d.tema}</td>
              <td>{d.apg}</td>
              <td>{d.reactAria}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Unstyled>
  )
}

/** Lo que una persona tiene que comprobar a mano: ninguna prueba automática lo ve. */
export function PruebaManual({ ficha }: { ficha: Ficha }) {
  return (
    <Unstyled>
      <section className="fc-tarjeta fc-tarjeta--aviso" aria-label="Prueba a mano">
        <p className="fc-tarjeta__titulo">Prueba a mano antes de darla por estable</p>
        <ul className="fc-lista">
          {ficha.accesibilidad.manual.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>
    </Unstyled>
  )
}

/* ───────────── De Figma a código ───────────── */

export function FigmaACodigo({ ficha }: { ficha: Ficha }) {
  return (
    <Unstyled>
      <table className="fc-tabla">
        <thead>
          <tr>
            <th scope="col">En Figma</th>
            <th scope="col">En código</th>
          </tr>
        </thead>
        <tbody>
          {ficha.propiedades.map((p) => (
            <tr key={p.figma}>
              <td>{p.figma}</td>
              <td>
                <Codigo>{p.codigo}</Codigo>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Unstyled>
  )
}
