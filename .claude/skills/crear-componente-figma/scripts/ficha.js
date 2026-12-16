// ficha.js · Dibuja la «Ficha del componente» completa a partir de DATOS.
// Cómo se usa: rellena DATOS (formato y ejemplo en references/ficha.md), pega este
// archivo entero en use_figma y guarda los IDs que devuelve.
// Si ya existe una ficha en la página, se detiene: nunca pisa trabajo hecho.

const DATOS = {/* … */};

// ── Sistema ────────────────────────────────────────────────────────────────
const pagina = await figma.getNodeByIdAsync(DATOS.paginaId);
if (!pagina || pagina.type !== 'PAGE') throw new Error('DATOS.paginaId no es una página');
await figma.setCurrentPageAsync(pagina);
if (pagina.children.some((n) => n.name === 'Ficha del componente')) {
  throw new Error('Esta página ya tiene una «Ficha del componente». No se ha cambiado nada.');
}
await Promise.all(['Regular', 'Semi Bold', 'Bold'].map((style) => figma.loadFontAsync({ family: 'Inter', style })));

const VARIABLES = Object.fromEntries((await figma.variables.getLocalVariablesAsync()).map((v) => [v.name, v]));
const ESTILOS = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
const variable = (nombre) => {
  if (!VARIABLES[nombre]) throw new Error(`No existe la variable «${nombre}»`);
  return VARIABLES[nombre];
};

// Todos los componentes se resuelven antes de dibujar: si falta uno, no queda nada a medias.
const COMPONENTES = {};
for (const [nombre, id] of Object.entries(DATOS.componentes)) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n || !['COMPONENT', 'COMPONENT_SET'].includes(n.type)) throw new Error(`«${nombre}» (${id}) no es un componente`);
  COMPONENTES[nombre] = n;
}
for (const icono of ['Icono/Correcto', 'Icono/Alerta']) {
  if (!COMPONENTES[icono]) throw new Error(`Falta «${icono}» en DATOS.componentes`);
}
const avisos = [];

// ── Piezas básicas ─────────────────────────────────────────────────────────
const tinta = (rol) =>
  figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable(rol));

const enlazar = (n, campos, nombre) => campos.forEach((c) => n.setBoundVariable(c, variable(nombre)));
const radio = (n, nombre) =>
  enlazar(n, ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'], nombre);

/** Marco con auto layout. `h` y `v`: HUG, FILL o un número en px. */
function marco(padre, nombre, o = {}) {
  const f = figma.createFrame();
  f.name = nombre;
  f.fills = o.fondo ? [tinta(o.fondo)] : [];
  f.layoutMode = o.dir || 'HORIZONTAL';
  f.primaryAxisAlignItems = o.principal || 'MIN';
  f.counterAxisAlignItems = o.cruzado || 'MIN';
  if (o.hueco) f.setBoundVariable('itemSpacing', variable(o.hueco));
  if (o.vertical) enlazar(f, ['paddingTop', 'paddingBottom'], o.vertical);
  if (o.horizontal) enlazar(f, ['paddingLeft', 'paddingRight'], o.horizontal);
  if (o.radio) radio(f, o.radio);
  if (o.borde) {
    f.strokes = [tinta(o.borde)];
    f.strokeWeight = 1;
    f.strokeAlign = 'INSIDE';
  }
  padre.appendChild(f);
  medir(f, o.h ?? 'HUG', o.v ?? 'HUG');
  return f;
}
function medir(n, h, v) {
  const ancho = typeof h === 'number' ? h : n.width;
  const alto = typeof v === 'number' ? v : n.height;
  if (typeof h === 'number' || typeof v === 'number') n.resize(ancho, alto);
  n.layoutSizingHorizontal = typeof h === 'number' ? 'FIXED' : h;
  n.layoutSizingVertical = typeof v === 'number' ? 'FIXED' : v;
}
async function texto(padre, contenido, estilo, rol, llenar = false) {
  const t = figma.createText();
  await t.setTextStyleIdAsync(ESTILOS[estilo].id);
  t.characters = contenido;
  t.fills = [tinta(rol)];
  padre.appendChild(t);
  if (llenar) {
    t.textAutoResize = 'HEIGHT';
    t.layoutSizingHorizontal = 'FILL';
  }
  return t;
}

/** Aplica propiedades escritas con su nombre visible: { Estado: 'Foco', Etiqueta: 'Precio' }. */
function propiedades(inst, props = {}) {
  const claves = Object.keys(inst.componentProperties);
  const valores = {};
  for (const [nombre, valor] of Object.entries(props)) {
    const clave = claves.find((k) => k === nombre || k.split('#')[0] === nombre);
    if (!clave) throw new Error(`«${inst.name}» no tiene la propiedad «${nombre}»`);
    const esIcono = inst.componentProperties[clave].type === 'INSTANCE_SWAP';
    valores[clave] = esIcono ? (COMPONENTES[valor]?.id ?? valor) : valor;
  }
  if (Object.keys(valores).length) inst.setProperties(valores);
}
/** { componente, props, ancho, dentro: { 'nombre de capa': props } } · ancho: 'llenar' o px. */
function instancia(padre, d) {
  const c = COMPONENTES[d.componente];
  if (!c) throw new Error(`Falta «${d.componente}» en DATOS.componentes`);
  const i = (c.type === 'COMPONENT_SET' ? c.defaultVariant : c).createInstance();
  i.name = d.componente;
  padre.appendChild(i);
  propiedades(i, d.props);
  for (const [capa, props] of Object.entries(d.dentro || {})) {
    const hija = i.findOne((n) => n.type === 'INSTANCE' && n.name === capa);
    if (!hija) throw new Error(`«${d.componente}» no tiene dentro una instancia «${capa}»`);
    propiedades(hija, props);
  }
  if (d.ancho === 'llenar') i.layoutSizingHorizontal = 'FILL';
  else if (typeof d.ancho === 'number') i.resize(d.ancho, i.height);
  return i;
}
async function apartado(ficha, titulo) {
  const s = marco(ficha, titulo, { dir: 'VERTICAL', hueco: 'space/4', h: 'FILL' });
  await texto(s, titulo, 'Título 2', 'color/text/primary');
  return s;
}
async function numero(padre, n) {
  const f = marco(padre, 'número', {
    fondo: 'color/action', radio: 'radius/card', principal: 'CENTER', cruzado: 'CENTER', h: 24, v: 24,
  });
  await texto(f, String(n), 'Pequeño', 'color/on-action');
  return f;
}

// ── Ficha ──────────────────────────────────────────────────────────────────
const ficha = figma.createFrame();
ficha.name = 'Ficha del componente';
pagina.appendChild(ficha);
ficha.x = 0;
ficha.y = 0;
ficha.fills = [tinta('color/background/page')];
ficha.layoutMode = 'VERTICAL';
enlazar(ficha, ['itemSpacing', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'], 'space/7');
medir(ficha, 1600, 'HUG');

try {
  // Cabecera
  const cab = marco(ficha, 'Cabecera', { dir: 'VERTICAL', hueco: 'space/3', h: 'FILL' });
  await texto(cab, 'Componente', 'Pequeño', 'color/brand');
  const tit = marco(cab, 'Título', { hueco: 'space/3', cruzado: 'CENTER' });
  await texto(tit, DATOS.nombre, 'Título 1', 'color/text/primary');
  const estable = DATOS.estado.startsWith('Estable');
  const est = marco(tit, 'Estado', {
    fondo: estable ? 'color/background/success' : 'color/background/card',
    radio: 'radius/control', vertical: 'space/1', horizontal: 'space/2',
  });
  await texto(est, DATOS.estado, 'Pequeño', estable ? 'color/success' : 'color/text/secondary');
  await texto(cab, DATOS.frase, 'Cuerpo', 'color/text/secondary', true);
  if (DATOS.nota) {
    const nota = marco(cab, 'Nota', {
      fondo: 'color/background/card', radio: 'radius/control', vertical: 'space/2', horizontal: 'space/3',
    });
    await texto(nota, DATOS.nota, 'Pequeño', 'color/text/secondary');
  }

  // Variantes (una o varias matrices)
  for (const bloque of [].concat(DATOS.variantes)) {
    const s = await apartado(ficha, bloque.titulo || 'Variantes');
    await texto(s, bloque.texto, 'Cuerpo', 'color/text/secondary', true);
    const matriz = marco(s, 'Matriz', { dir: 'VERTICAL', hueco: 'space/3', h: 'FILL' });
    const conEtiquetas = bloque.filas.some((f) => f.nombre);
    if (bloque.columnas?.length) {
      const cols = marco(matriz, 'Columnas', { hueco: 'space/3', h: 'FILL' });
      if (conEtiquetas) marco(cols, 'esquina', { h: 176, v: 1 });
      for (const c of bloque.columnas) {
        await texto(marco(cols, c, { h: 'FILL' }), c, 'Pequeño', 'color/text/secondary');
      }
    }
    for (const fila of bloque.filas) {
      if (bloque.columnas?.length && fila.celdas.length !== bloque.columnas.length) {
        throw new Error(`La fila «${fila.nombre}» tiene ${fila.celdas.length} celdas y hay ${bloque.columnas.length} columnas`);
      }
      const f = marco(matriz, fila.nombre || 'Fila', { hueco: 'space/3', cruzado: 'CENTER', h: 'FILL' });
      if (conEtiquetas) {
        await texto(marco(f, 'etiqueta', { h: 176 }), fila.nombre, 'Pequeño', 'color/text/secondary', true);
      }
      const celdas = fila.celdas.map((d, i) => {
        const nombre = [fila.nombre, bloque.columnas?.[i]].filter(Boolean).join(' ') || d.componente;
        const celda = marco(f, nombre, {
          fondo: 'color/background/card', radio: 'radius/card', vertical: 'space/5', horizontal: 'space/5',
          principal: 'CENTER', cruzado: 'CENTER', h: 'FILL',
        });
        instancia(celda, d);
        return celda;
      });
      // Se mide con la fila completa: hasta entonces las celdas no tienen su ancho final.
      celdas.forEach((c) => {
        c.layoutSizingVertical = 'FILL';
        if (c.children[0].width > c.width - 64) avisos.push(`«${c.name}» no cabe en su celda: pon los estados en filas o usa ancho: 'llenar'.`);
      });
    }
  }

  // Anatomía
  const A = DATOS.anatomia;
  const sa = await apartado(ficha, 'Anatomía');
  const an = marco(sa, 'Anatomía', { dir: A.apilada ? 'VERTICAL' : 'HORIZONTAL', hueco: 'space/6', cruzado: 'CENTER', h: 'FILL' });
  const lienzo = marco(an, 'Lienzo', {
    fondo: 'color/background/card', radio: 'radius/card', vertical: 'space/8', horizontal: 'space/7',
    principal: 'CENTER', cruzado: 'CENTER', h: A.apilada ? 'FILL' : 720,
  });
  const ejemplo = instancia(lienzo, A.ejemplo);
  const leyenda = marco(an, 'Leyenda', { dir: 'VERTICAL', hueco: 'space/3', h: 'FILL' });
  for (const [i, p] of A.partes.entries()) {
    const fila = marco(leyenda, p.nombre, { hueco: 'space/3', h: 'FILL' });
    await numero(fila, i + 1);
    const t = marco(fila, 'texto', { dir: 'VERTICAL', hueco: 'space/1', h: 'FILL' });
    await texto(t, p.nombre, 'Botón', 'color/text/primary', true);
    await texto(t, p.texto, 'Pequeño', 'color/text/secondary', true);
  }
  // Números del lienzo: se calculan a partir de la capa que señalan.
  const L = lienzo.absoluteBoundingBox;
  const E = ejemplo.absoluteBoundingBox;
  const puestos = [];
  for (const [i, p] of A.partes.entries()) {
    const candidatas = p.capa ? ejemplo.findAll((n) => n.name === p.capa && n.absoluteBoundingBox) : [ejemplo];
    const visibles = candidatas.filter((n) => {
      for (let q = n; q && q !== ejemplo; q = q.parent) if (!q.visible) return false;
      return true;
    });
    const capa = visibles[p.indice || 0];
    if (!capa) throw new Error(`Anatomía: no encuentro visible la capa «${p.capa}» para «${p.nombre}»`);
    const c = capa.absoluteBoundingBox;
    const lado = p.lado || 'arriba';
    const enVertical = lado === 'arriba' || lado === 'abajo';
    const px = enVertical ? c.x + c.width * (p.donde ?? 0.5) : lado === 'izquierda' ? c.x : c.x + c.width;
    const py = enVertical ? (lado === 'arriba' ? c.y : c.y + c.height) : c.y + c.height * (p.donde ?? 0.5);
    const x = Math.round(px - L.x);
    const y = Math.round(py - L.y);
    const borde = {
      arriba: E.y - L.y - 24, abajo: E.y + E.height - L.y + 24,
      izquierda: E.x - L.x - 24, derecha: E.x + E.width - L.x + 24,
    }[lado];
    const num = await numero(lienzo, i + 1);
    const guia = figma.createRectangle();
    guia.name = 'guía';
    const punto = figma.createEllipse();
    punto.name = 'punto';
    for (const g of [guia, punto]) {
      g.fills = [tinta('color/text/primary')];
      lienzo.appendChild(g);
    }
    for (const g of [num, guia, punto]) g.layoutPositioning = 'ABSOLUTE';
    punto.resize(7, 7);
    punto.x = x - 3;
    punto.y = y - 3;
    if (enVertical) {
      guia.resize(1, Math.max(1, Math.round(Math.abs(borde - y))));
      guia.x = x;
      guia.y = Math.min(borde, y);
      num.x = x - 12;
      num.y = lado === 'arriba' ? borde - 24 : borde;
    } else {
      guia.resize(Math.max(1, Math.round(Math.abs(borde - x))), 1);
      guia.x = Math.min(borde, x);
      guia.y = y;
      num.y = y - 12;
      num.x = lado === 'izquierda' ? borde - 24 : borde;
    }
    const choque = puestos.find((o) => Math.abs(o.x - num.x) < 28 && Math.abs(o.y - num.y) < 28);
    if (choque) avisos.push(`Anatomía: los números ${choque.n} y ${i + 1} se pisan. Cambia «lado» o «donde».`);
    puestos.push({ n: i + 1, x: num.x, y: num.y });
  }

  // Uso
  const U = DATOS.uso;
  const su = await apartado(ficha, 'Uso');
  const uso = marco(su, 'Uso', { dir: U.apilado ? 'VERTICAL' : 'HORIZONTAL', hueco: 'space/5', h: 'FILL' });
  const ejemplos = [];
  for (const [nombre, d, icono, rol] of [
    ['Haz', U.haz, 'Icono/Correcto', 'color/success'],
    ['No hagas', U.noHagas, 'Icono/Alerta', 'color/error'],
  ]) {
    const t = marco(uso, nombre, { dir: 'VERTICAL', radio: 'radius/card', borde: 'color/border', h: 'FILL' });
    const ej = marco(t, 'ejemplo', {
      dir: d.enColumna ? 'VERTICAL' : 'HORIZONTAL', fondo: 'color/background/card', hueco: 'space/3',
      vertical: 'space/5', horizontal: 'space/5', principal: 'CENTER', cruzado: 'CENTER', h: 'FILL',
    });
    // `juntos`: las instancias van pegadas en un grupo, como las opciones de una lista.
    const destino = d.juntos ? marco(ej, 'grupo', { dir: 'VERTICAL' }) : ej;
    d.ejemplos.forEach((x) => instancia(destino, x));
    ejemplos.push(ej);
    const tx = marco(t, 'texto', { dir: 'VERTICAL', hueco: 'space/2', vertical: 'space/4', horizontal: 'space/4', h: 'FILL' });
    const cb = marco(tx, 'cabecera', { hueco: 'space/2', cruzado: 'CENTER' });
    const ic = instancia(cb, { componente: icono });
    ic.findAllWithCriteria({ types: ['VECTOR'] }).forEach((v) => { v.strokes = [tinta(rol)]; });
    await texto(cb, nombre, 'Botón', rol);
    await texto(tx, d.texto, 'Cuerpo', 'color/text/primary', true);
  }
  if (!U.apilado) {
    const alto = Math.max(...ejemplos.map((e) => e.height));
    ejemplos.forEach((e) => { if (e.height < alto) e.minHeight = alto; });
    uso.children.forEach((t) => { t.layoutSizingVertical = 'FILL'; });
  }

  // Accesibilidad y código
  const X = DATOS.accesibilidad;
  const sx = await apartado(ficha, 'Accesibilidad y código');
  const guia = marco(sx, 'guía', { hueco: 'space/5', h: 'FILL' });
  guia.layoutWrap = 'WRAP';
  guia.setBoundVariable('counterAxisSpacing', variable('space/5'));
  const tarjeta = async (titulo) => {
    const t = marco(guia, titulo, {
      dir: 'VERTICAL', fondo: 'color/background/card', radio: 'radius/card', hueco: 'space/2',
      vertical: 'space/4', horizontal: 'space/4', h: 720,
    });
    await texto(t, titulo, 'Botón', 'color/text/primary', true);
    return t;
  };
  const t1 = await tarjeta('Nombre accesible');
  await texto(t1, X.nombre, 'Cuerpo', 'color/text/secondary', true);
  const t2 = await tarjeta('Teclado');
  if (typeof X.teclado === 'string') await texto(t2, X.teclado, 'Cuerpo', 'color/text/secondary', true);
  else {
    for (const [tecla, hace] of X.teclado) {
      const f = marco(t2, `tecla · ${tecla}`, { hueco: 'space/3', cruzado: 'CENTER', h: 'FILL' });
      const k = marco(marco(f, 'celda', { h: 136 }), 'tecla', {
        fondo: 'color/background/page', borde: 'color/border', radio: 'radius/control', vertical: 'space/1', horizontal: 'space/2',
      });
      await texto(k, tecla, 'Pequeño', 'color/text/primary');
      await texto(f, hace, 'Pequeño', 'color/text/secondary', true);
      if (k.width > 136) avisos.push(`La tecla «${tecla}» es más ancha que su celda: acorta el texto.`);
    }
  }
  const t3 = await tarjeta('Estados');
  await texto(t3, X.estados, 'Cuerpo', 'color/text/secondary', true);
  const t4 = await tarjeta('En código');
  const cod = marco(t4, 'código', {
    fondo: 'color/background/page', borde: 'color/border', radio: 'radius/control', vertical: 'space/2', horizontal: 'space/3', h: 'FILL',
  });
  await texto(cod, X.importar, 'Pequeño', 'color/text/primary', true);
  await texto(t4, X.codigo, 'Pequeño', 'color/text/secondary', true);
  // Las dos tarjetas de cada fila miden lo mismo de alto.
  for (const [a, b] of [[t1, t2], [t3, t4]]) {
    const alto = Math.max(a.height, b.height);
    for (const t of [a, b]) medir(t, 720, alto);
  }
} catch (e) {
  // Solo se borra lo que acaba de crear este script.
  ficha.remove();
  throw e;
}

return { fichaId: ficha.id, ancho: ficha.width, alto: Math.round(ficha.height), apartados: ficha.children.map((n) => n.name), avisos };
