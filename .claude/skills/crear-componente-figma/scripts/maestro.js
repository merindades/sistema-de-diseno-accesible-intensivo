// maestro.js · Funciones para construir el componente maestro con los tokens ya enlazados.
// Cómo se usa: pega este archivo en use_figma y escribe debajo el código del componente.
// Ejemplo completo al final.

const PAGINA_ID = ''; // La página ↳, ya creada

const pagina = await figma.getNodeByIdAsync(PAGINA_ID);
if (!pagina || pagina.type !== 'PAGE') throw new Error('PAGINA_ID no es una página');
await figma.setCurrentPageAsync(pagina);
await Promise.all(['Regular', 'Semi Bold', 'Bold'].map((style) => figma.loadFontAsync({ family: 'Inter', style })));
const VARIABLES = Object.fromEntries((await figma.variables.getLocalVariablesAsync()).map((v) => [v.name, v]));
const ESTILOS = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
const variable = (nombre) => {
  if (!VARIABLES[nombre]) throw new Error(`No existe la variable «${nombre}»`);
  return VARIABLES[nombre];
};
const tinta = (rol) =>
  figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable(rol));
/** enlazar(nodo, { itemSpacing: 'space/2', minHeight: 'target/min' }) */
const enlazar = (n, mapa) => Object.entries(mapa).forEach(([campo, nombre]) => n.setBoundVariable(campo, variable(nombre)));
const esquinas = (n, nombre) =>
  ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'].forEach((c) => n.setBoundVariable(c, variable(nombre)));
/** Borde de control: 1 px, por decisión de la dueña del sistema. */
const borde = (n, rol) => { n.strokes = [tinta(rol)]; n.strokeWeight = 1; n.strokeAlign = 'INSIDE'; };

/** Borde de cajas y círculos que se marcan: 2 px, con su variable. */
const bordeMarca = (n, rol) => { n.strokes = [tinta(rol)]; n.strokeAlign = 'INSIDE'; n.setBoundVariable('strokeWeight', variable('border/width')); };

/** Convierte un marco o componente en auto layout que se ajusta a su contenido y no recorta el foco. */
function disponer(n, dir = 'HORIZONTAL', cruzado = 'CENTER') {
  n.layoutMode = dir;
  n.primaryAxisSizingMode = 'AUTO';
  n.counterAxisSizingMode = 'AUTO';
  n.counterAxisAlignItems = cruzado;
  n.fills = [];
  n.clipsContent = false;
  return n;
}
async function texto(padre, nombre, contenido, estilo, rol) {
  const t = figma.createText();
  t.name = nombre;
  await t.setTextStyleIdAsync(ESTILOS[estilo].id);
  t.characters = contenido;
  t.fills = [tinta(rol)];
  padre.appendChild(t);
  return t;
}
/** Anillo de foco: a 2 px del control y de 3 px de grosor. `radio`: el del control, en px. */
function anillo(padre, radio) {
  const r = figma.createRectangle();
  r.name = 'foco';
  padre.appendChild(r);
  if (padre.layoutMode !== 'NONE') r.layoutPositioning = 'ABSOLUTE';
  const fuera = variable('focus/offset').resolveForConsumer(padre).value + variable('focus/width').resolveForConsumer(padre).value;
  r.resize(padre.width + fuera * 2, padre.height + fuera * 2);
  r.x = -fuera;
  r.y = -fuera;
  r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  r.cornerRadius = radio + fuera;
  r.fills = [];
  r.strokes = [tinta('color/focus')];
  r.strokeAlign = 'INSIDE';
  ['strokeTopWeight', 'strokeBottomWeight', 'strokeLeftWeight', 'strokeRightWeight'].forEach((c) => r.setBoundVariable(c, variable('focus/width')));
  padre.clipsContent = false;
  return r;
}
/** Desactivado: opacidad de toda la variante. */
const desactivar = (variante) => variante.setBoundVariable('opacity', variable('opacity/disabled'));

/**
 * Une las variantes («Marca=Elegida, Estado=Foco»), las ordena en cuadrícula y coloca el conjunto.
 * `columnas` es el eje que va en horizontal. El orden es el mismo en que se crean.
 */
function conjunto(nombre, variantes, { columnas = 'Estado' } = {}) {
  const c = figma.combineAsVariants(variantes, pagina);
  c.name = nombre;
  const unicos = (lista) => [...new Set(lista)];
  const otros = (v) => Object.entries(v.variantProperties).filter(([k]) => k !== columnas).map(([, x]) => x).join('|');
  const cols = unicos(variantes.map((v) => v.variantProperties[columnas]));
  const filas = unicos(variantes.map(otros));
  const ancho = cols.map((x) => Math.max(...variantes.filter((v) => v.variantProperties[columnas] === x).map((v) => v.width)));
  const alto = filas.map((x) => Math.max(...variantes.filter((v) => otros(v) === x).map((v) => v.height)));
  const hueco = 32;
  const antes = (lista, i) => hueco + lista.slice(0, i).reduce((s, x) => s + x + hueco, 0);
  c.layoutMode = 'NONE';
  variantes.forEach((v) => {
    v.x = antes(ancho, cols.indexOf(v.variantProperties[columnas]));
    v.y = antes(alto, filas.indexOf(otros(v)));
  });
  c.resizeWithoutConstraints(antes(ancho, cols.length), antes(alto, filas.length));
  c.fills = [tinta('color/background/page')];
  esquinas(c, 'radius/card');
  c.x = 1760;
  c.y = 0;
  return c;
}
/** propiedad(c, 'Etiqueta', 'TEXT', 'Enmarcado', 'etiqueta', 'characters') · campo: characters, visible o mainComponent. */
function propiedad(c, nombre, tipo, valor, capa, campo) {
  const clave = c.addComponentProperty(nombre, tipo, valor);
  const nodos = (c.type === 'COMPONENT_SET' ? c.children : [c]).flatMap((v) => v.findAll((n) => n.name === capa));
  if (!nodos.length) throw new Error(`Propiedad «${nombre}»: no hay ninguna capa «${capa}»`);
  nodos.forEach((n) => { n.componentPropertyReferences = { ...(n.componentPropertyReferences || {}), [campo]: clave }; });
  return clave;
}

// ── Escribe aquí el componente ─────────────────────────────────────────────
// const variantes = [];
// for (const estado of ['Normal', 'Sobre', 'Foco', 'Desactivado']) {
//   const v = disponer(figma.createComponent());
//   v.name = `Estado=${estado}`;
//   enlazar(v, { itemSpacing: 'space/2', minHeight: 'target/min' });
//   await texto(v, 'etiqueta', 'Enmarcado', 'Cuerpo', 'color/text/primary');
//   if (estado === 'Foco') anillo(v, 6);
//   if (estado === 'Desactivado') desactivar(v);
//   variantes.push(v);
// }
// const c = conjunto('Nombre', variantes);
// propiedad(c, 'Etiqueta', 'TEXT', 'Enmarcado', 'etiqueta', 'characters');
// c.description = 'Para qué sirve. En código: Nombre (Base de React Aria).';
// return { id: c.id, variantes: c.children.map((v) => `${v.id} ${v.name}`) };
