#!/usr/bin/env node
// revisar.mjs · Solo lectura. Comprueba una componente de código contra su ficha y las reglas del sistema.
//
//   node .claude/skills/pasar-componente-a-codigo/scripts/revisar.mjs src/ui/atomos/Casilla
//
// `fallos` tiene que quedar vacío. `avisos` son cosas que hay que mirar y decidir.
// Lo que este script no ve (cómo suena en un lector de pantalla, si se entiende) se revisa a mano.

import { existsSync, readFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const carpeta = resolve(process.argv[2] ?? '')
const nombre = basename(carpeta)
const raiz = resolve(carpeta, '../../../..')
const fallos = []
const avisos = []
const fallo = (t) => fallos.push(t)
const aviso = (t) => avisos.push(t)
const leer = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '')
const archivo = (ext) => join(carpeta, `${nombre}${ext}`)

// ── Archivos ────────────────────────────────────────────────────────────────
for (const ext of ['.tsx', '.css', '.stories.tsx', '.mdx', '.ficha.ts']) {
  if (!existsSync(archivo(ext))) fallo(`Falta ${nombre}${ext}`)
}
if (!existsSync(join(carpeta, 'index.ts'))) fallo('Falta index.ts')
if (!leer(join(raiz, 'src/ui/index.ts')).includes(`{ ${nombre},`)) fallo(`${nombre} no se exporta desde src/ui/index.ts`)
if (fallos.length) terminar()

const tsx = leer(archivo('.tsx'))
const css = leer(archivo('.css'))
const historias = leer(archivo('.stories.tsx'))
const mdx = leer(archivo('.mdx'))
const { ficha } = await import(pathToFileURL(archivo('.ficha.ts')).href)

// ── Ficha: la APG va antes que el código ─────────────────────────────────────
const a = ficha.accesibilidad
if (a.patron) {
  if (!a.patron.url.startsWith('https://www.w3.org/WAI/ARIA/apg/patterns/')) fallo('El patrón no enlaza a una ficha de la APG')
  if (!a.teclado.length) fallo('La ficha no tiene teclado: copia las teclas del patrón de la APG')
} else if (!a.sinPatron) fallo('Sin patrón de la APG hay que explicar en `sinPatron` qué prácticas se siguen')
if (!a.aria.length) fallo('La ficha no tiene roles, estados ni propiedades')
if (!a.nombre) fallo('La ficha no dice de dónde sale el nombre accesible')
if (!a.manual.length) fallo('La ficha no tiene pruebas a mano (VoiceOver, zoom, contraste alto)')
if (!ficha.variantes.length) fallo('La ficha no tiene variantes de Figma')
if (!ficha.codigo.base.url.includes('react-aria')) aviso('La base no enlaza a la documentación de React Aria')

// ── Historias: cada línea de la ficha tiene la suya ───────────────────────────
const bloques = {}
const partes = historias.split(/^export const /m).slice(1)
for (const p of partes) bloques[p.match(/^(\w+)/)[1]] = p
const existe = (h, para) => {
  if (!bloques[h]) fallo(`Falta la historia «${h}» (${para})`)
  return bloques[h]
}
ficha.variantes.forEach((v) => existe(v.historia, `variante ${v.figma}`))
for (const t of a.teclado) {
  const b = existe(t.historia, `tecla ${t.tecla}`)
  if (b && !/play:/.test(b)) fallo(`La historia «${t.historia}» no prueba la tecla ${t.tecla}: le falta \`play\``)
  if (b && !/userEvent\.(keyboard|tab)/.test(b)) fallo(`La historia «${t.historia}» no pulsa ninguna tecla (userEvent.keyboard o userEvent.tab)`)
}
for (const r of a.aria) {
  const b = existe(r.historia, `${r.atributo}`)
  if (b && !/play:[\s\S]*expect/.test(b)) fallo(`La historia «${r.historia}» no comprueba «${r.atributo}»: le falta un \`expect\` en \`play\``)
}
const citadas = new Set([...ficha.variantes, ...a.teclado, ...a.aria].map((x) => x.historia))
Object.keys(bloques)
  .filter((h) => !citadas.has(h) && !h.startsWith('Uso'))
  .forEach((h) => aviso(`La historia «${h}» no aparece en la ficha`))
if (!historias.includes(`title: '${ficha.codigo.titulo}'`)) fallo(`El título de las historias no es «${ficha.codigo.titulo}»`)
if (/test:\s*'(todo|off)'/.test(historias)) fallo('Las historias rebajan la revisión de accesibilidad (a11y.test): corrige la componente')
if (/disable:\s*true|rules:\s*\[/.test(historias)) aviso('Las historias cambian reglas de axe: explica por qué en un comentario')

// ── Componente ──────────────────────────────────────────────────────────────
if (!/from 'react-aria-components'/.test(tsx)) fallo('El componente no usa React Aria')
const base = ficha.codigo.base.nombre
if (!new RegExp(`\\b${base}\\b`).test(tsx)) fallo(`El componente no usa ${base}, la base que dice la ficha`)
const interfaz = tsx.match(/export interface \w+Props \{([\s\S]*?)\n\}/)?.[1] ?? ''
if (!interfaz) fallo(`Falta \`export interface ${nombre}Props\``)
const lineas = interfaz.split('\n')
lineas.forEach((l, i) => {
  const prop = l.match(/^ {2}(\w+)\??:/)?.[1]
  if (prop && !/\*\/\s*$/.test(lineas[i - 1] ?? '')) fallo(`La prop «${prop}» no tiene comentario JSDoc`)
})
for (const p of ficha.propiedades) {
  const codigo = p.codigo.match(/^[a-z]\w*/)?.[0]
  if (codigo && !interfaz.includes(`${codigo}?:`) && !interfaz.includes(`${codigo}:`)) fallo(`La propiedad de Figma «${p.figma}» (${codigo}) no está en ${nombre}Props`)
}
if (/style=\{\{/.test(tsx)) aviso('El componente usa estilos en línea: ponlos en el CSS, con tokens')
if (/aria-hidden/.test(tsx) === false && /<svg|Icono/.test(tsx)) aviso('Hay iconos: comprueba que son decorativos o que tienen nombre')

// ── CSS: solo tokens ────────────────────────────────────────────────────────
const tokensCss = leer(join(raiz, 'src/tokens/tokens.css'))
const paleta = [...tokensCss.matchAll(/^\s*(--[\w-]+):\s*#[0-9a-f]{3,8}\s*;/gim)].map((m) => m[1])
const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '')
css.split('\n').forEach((l, i) => {
  const codigo = l.replace(/\/\*.*?\*\//g, '')
  const excepcion = /excepción/i.test(css.split('\n').slice(Math.max(0, i - 6), i + 1).join(' '))
  if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(codigo)) fallo(`Color escrito a mano en ${nombre}.css:${i + 1}`)
  if (/\b\d*\.?\d+(px|rem|em)\b/.test(codigo) && !excepcion) fallo(`Medida escrita a mano en ${nombre}.css:${i + 1} (si es una excepción aprobada, explícala en un comentario con «Excepción»)`)
  paleta.forEach((v) => { if (codigo.includes(`var(${v})`)) fallo(`Color de Paleta ${v} en ${nombre}.css:${i + 1}: usa un rol`) })
})
const usados = new Set([...sinComentarios.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]).filter((v) => tokensCss.includes(`${v}:`)))
const aVar = (t) => `--${t.replace(/\//g, '-')}`
const declarados = new Set(ficha.tokens.map((t) => aVar(t.token)))
usados.forEach((v) => { if (!declarados.has(v)) fallo(`El CSS usa ${v} y la ficha no lo lista en «tokens»`) })
declarados.forEach((v) => { if (!usados.has(v)) fallo(`La ficha lista ${v} y el CSS no lo usa`) })
declarados.forEach((v) => { if (!tokensCss.includes(`${v}:`)) fallo(`${v} no existe en tokens.css: no se inventan tokens`) })
if (!/\[data-focus-visible\][^{]*\{[^}]*outline:\s*var\(--focus-width\)\s+solid\s+var\(--color-focus\)/.test(sinComentarios)) fallo('Falta el foco visible: [data-focus-visible] con outline var(--focus-width) solid var(--color-focus)')
if (!sinComentarios.includes('var(--focus-offset)')) fallo('El anillo de foco no usa --focus-offset')
if (/outline:\s*(none|0)\b/.test(sinComentarios)) fallo('El CSS quita el contorno de foco')
if (!sinComentarios.includes('var(--target-min)')) aviso('El CSS no usa --target-min: comprueba que la zona que se pulsa mide 44 px')
if (/isDisabled/.test(tsx) && !sinComentarios.includes('var(--opacity-disabled)')) fallo('Desactivado sin --opacity-disabled')
if (!/forced-colors/.test(sinComentarios)) aviso('No hay estilos para el modo de contraste alto (forced-colors): comprueba que se ve')

// ── Documentación ──────────────────────────────────────────────────────────
if (!/<Meta of=\{/.test(mdx)) fallo('La página .mdx no está enlazada con <Meta of={…} />')
for (const bloque of ['Resumen', 'Matriz', 'Anatomia', 'Tokens', 'Uso', 'Patron', 'Teclado', 'Aria', 'Diferencias', 'PruebaManual', 'FigmaACodigo']) {
  if (!new RegExp(`<${bloque}[\\s>]`).test(mdx)) fallo(`La documentación no usa el bloque <${bloque}>`)
}
ficha.variantes.forEach((v) => { if (!mdx.includes(`S.${v.historia}`) && !mdx.includes(`.${v.historia}}`)) aviso(`La variante «${v.figma}» no se ve en la documentación`) })

terminar()

function terminar() {
  console.log(JSON.stringify({ componente: nombre, correcto: fallos.length === 0, fallos, avisos }, null, 2))
  process.exit(fallos.length ? 1 : 0)
}
