// auditar.js · Solo lectura. Revisa un componente y su ficha con las reglas del sistema.
// Cómo se usa: rellena REVISAR y pega este archivo entero en use_figma.
// `fallos` tiene que quedar vacío. `avisos` son cosas que hay que mirar y decidir.

const REVISAR = {
  paginaId: '',       // Página ↳ del componente
  maestros: [],       // IDs del componente o componentes maestros
  esControl: true,    // ¿Se puede pulsar o enfocar? Activa las reglas de foco y de 44 px
};

const pagina = await figma.getNodeByIdAsync(REVISAR.paginaId);
if (!pagina || pagina.type !== 'PAGE') throw new Error('REVISAR.paginaId no es una página');
await figma.setCurrentPageAsync(pagina);
const todas = await figma.variables.getLocalVariablesAsync();
const V = Object.fromEntries(todas.map((v) => [v.id, v]));
const colecciones = Object.fromEntries((await figma.variables.getLocalVariableCollectionsAsync()).map((c) => [c.id, c.name]));
const estilos = new Set((await figma.getLocalTextStylesAsync()).map((s) => s.id));

const fallos = new Map();
const avisos = new Map();
const apuntar = (lista, regla, n) => {
  if (!lista.has(regla)) lista.set(regla, []);
  lista.get(regla).push(n ? `${n.name} (${n.id})` : '');
};
const fallo = (regla, n) => apuntar(fallos, regla, n);
const aviso = (regla, n) => apuntar(avisos, regla, n);

const solidos = (a) => (Array.isArray(a) ? a.filter((p) => p.visible !== false && p.type === 'SOLID') : []);

/** Recorre sin entrar en las instancias: lo de dentro es cosa de su maestro. */
function recorrer(n, f) {
  f(n);
  if (n.type !== 'INSTANCE' && 'children' in n) n.children.forEach((c) => recorrer(c, f));
}
function tokens(n, esConjunto) {
  if (n.type === 'INSTANCE') return;
  const b = n.boundVariables || {};
  for (const campo of ['fills', 'strokes']) {
    if (!(campo in n)) continue;
    for (const p of solidos(n[campo])) {
      const v = p.boundVariables?.color && V[p.boundVariables.color.id];
      if (!v) fallo('Color escrito a mano, sin variable de Roles', n);
      else if (colecciones[v.variableCollectionId] === 'Paleta') fallo('Color de Paleta: usa un rol', n);
    }
  }
  if (n.type === 'TEXT' && !estilos.has(n.textStyleId)) fallo('Texto sin estilo del sistema', n);
  // En un conjunto de variantes sin auto layout, la separación es solo orden del lienzo.
  if ('layoutMode' in n && n.layoutMode !== 'NONE') {
    for (const c of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) {
      if (c === 'itemSpacing' && n.primaryAxisAlignItems === 'SPACE_BETWEEN') continue;
      if (n[c] && !b[c]) fallo('Espacio escrito a mano, sin variable space/*', n);
    }
  }
  if ('topLeftRadius' in n && n.topLeftRadius && !b.topLeftRadius && n.name !== 'foco' && n.type !== 'ELLIPSE') {
    fallo('Esquinas escritas a mano, sin variable radius/*', n);
  }
  if ('strokes' in n && solidos(n.strokes).length && n.type !== 'VECTOR' && !esConjunto) {
    const enlazado = b.strokeWeight || b.strokeTopWeight;
    const grosor = n.strokeWeight === figma.mixed ? Math.max(n.strokeTopWeight, n.strokeBottomWeight) : n.strokeWeight;
    if (!enlazado && grosor !== 1) fallo('Borde escrito a mano distinto de 1 px', n);
  }
  if (n.opacity < 1 && !b.opacity) fallo('Opacidad escrita a mano, sin opacity/disabled', n);
}

// ── Maestros ───────────────────────────────────────────────────────────────
const lineal = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luz = ({ r, g, b }) => 0.2126 * lineal(r) + 0.7152 * lineal(g) + 0.0722 * lineal(b);
const contraste = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const resolver = (nombre, n) => todas.find((v) => v.name === nombre).resolveForConsumer(n).value;
const color = (p, n) => (p.boundVariables?.color ? V[p.boundVariables.color.id].resolveForConsumer(n).value : p.color);

const variantesPorId = {};
for (const id of REVISAR.maestros) {
  const m = await figma.getNodeByIdAsync(id);
  if (!m || !['COMPONENT', 'COMPONENT_SET'].includes(m.type)) throw new Error(`${id} no es un componente`);
  const variantes = m.type === 'COMPONENT_SET' ? m.children : [m];
  variantes.forEach((v) => { variantesPorId[v.id] = `${m.name} · ${v.name}`; });
  recorrer(m, (n) => tokens(n, n === m && m.type === 'COMPONENT_SET'));

  if (!m.description) fallo('El componente no tiene descripción', m);
  else if (!/En código/.test(m.description)) aviso('La descripción no dice «En código: …»', m);

  // Propiedades: cada una tiene que mover algo.
  const usadas = new Set();
  recorrer(m, (n) => Object.values(n.componentPropertyReferences || {}).forEach((k) => usadas.add(k)));
  for (const [clave, def] of Object.entries(m.componentPropertyDefinitions)) {
    if (def.type !== 'VARIANT' && !usadas.has(clave)) fallo(`La propiedad «${clave.split('#')[0]}» no está conectada a ninguna capa`, m);
  }

  // Variantes que se pisan o se salen del conjunto.
  if (m.type === 'COMPONENT_SET') {
    variantes.forEach((a, i) => {
      if (a.x + a.width > m.width || a.y + a.height > m.height) fallo('Variante fuera del marco del conjunto', a);
      variantes.slice(i + 1).forEach((b) => {
        if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) fallo('Variantes que se pisan', a);
      });
    });
    // Con dos ejes, cada fila de la cuadrícula tiene un solo valor del otro eje.
    const ejes = Object.keys(m.componentPropertyDefinitions).filter((k) => m.componentPropertyDefinitions[k].type === 'VARIANT');
    const porFila = {};
    variantes.forEach((v) => (porFila[Math.round(v.y)] ||= []).push(v.variantProperties));
    if (ejes.length === 2 && !ejes.some((e) => Object.values(porFila).every((f) => new Set(f.map((p) => p[e])).size === 1))) {
      fallo('Variantes descolocadas: cada fila debe tener un solo valor de un eje', m);
    }
  }

  const estados = variantes.map((v) => v.variantProperties?.Estado).filter(Boolean);
  if (REVISAR.esControl) {
    if (!estados.includes('Foco')) fallo('Falta el estado Foco', m);
    if (!estados.includes('Sobre')) aviso('No tiene estado Sobre: explícalo en la ficha o añádelo', m);
    if (!estados.some((e) => /^Desactivad/.test(e))) aviso('No tiene estado Desactivado: explícalo en la ficha o añádelo', m);
  }

  for (const v of variantes) {
    const estado = v.variantProperties?.Estado || '';
    const desactivado = /^Desactivad/.test(estado);
    if (estado === 'Foco') {
      const anillo = v.findOne((n) => n.name === 'foco');
      if (!anillo) fallo('La variante Foco no tiene la capa «foco»', v);
      else {
        const b = anillo.boundVariables || {};
        if (!b.strokeWeight && !b.strokeTopWeight) fallo('El anillo no usa focus/width', anillo);
        if (anillo.type === 'RECTANGLE') {
          const p = anillo.parent;
          const bien = anillo.x === -5 && anillo.y === -5 && Math.abs(anillo.width - p.width - 10) < 0.5 && Math.abs(anillo.height - p.height - 10) < 0.5;
          if (!bien) fallo('El anillo no está separado 2 px (focus/offset) por los cuatro lados', anillo);
          for (let q = p; q && q.type !== 'COMPONENT_SET'; q = q.parent) if (q.clipsContent) fallo('Una capa recorta el anillo de foco', q);
        }
      }
    }
    if (desactivado) {
      const conOpacidad = v.findAll((n) => n.boundVariables?.opacity);
      if (!v.boundVariables?.opacity && !conOpacidad.length) fallo('Desactivado sin la variable opacity/disabled', v);
    }
    if (REVISAR.esControl) {
      const zona = [v, ...v.findAll()].some((n) => ['minHeight', 'height'].some((c) => V[n.boundVariables?.[c]?.id]?.name === 'target/min'));
      if (!zona) fallo('Sin zona de pulsación de 44 px (target/min)', v);
    }
    // Contraste AA. Si no hay fondo propio, se mide contra los dos fondos del sistema.
    if (!desactivado) {
      const fondos = (n) => {
        // El anillo se dibuja fuera del control, así que su fondo es el de la página o la tarjeta.
        if (n.name === 'foco') return [resolver('color/background/page', v), resolver('color/background/card', v)];
        for (let q = n.parent; q && q.type !== 'COMPONENT_SET' && q.type !== 'PAGE'; q = q.parent) {
          const s = 'fills' in q ? solidos(q.fills) : [];
          if (s.length) return [color(s[s.length - 1], q)];
        }
        return [resolver('color/background/page', v), resolver('color/background/card', v)];
      };
      const medir = (n, p, minimo, que) => {
        const r = Math.min(...fondos(n).map((f) => contraste(color(p, n), f)));
        if (r < minimo) fallo(`Contraste de ${que} por debajo de ${minimo}:1`, { name: `${v.name} / ${n.name} = ${r.toFixed(2)}`, id: n.id });
      };
      v.findAll((n) => n.visible).forEach((n) => {
        if (n.type === 'TEXT') solidos(n.fills).forEach((p) => medir(n, p, n.fontSize >= 24 ? 3 : 4.5, 'texto'));
        else if ('strokes' in n) solidos(n.strokes).forEach((p) => medir(n, p, 3, n.type === 'VECTOR' ? 'icono' : 'borde'));
      });
    }
  }
}

// ── Ficha ──────────────────────────────────────────────────────────────────
const fichas = pagina.children.filter((n) => n.name === 'Ficha del componente');
if (fichas.length !== 1) fallo(`Hay ${fichas.length} fichas en la página y debe haber 1`);
const ficha = fichas[0];
if (ficha) {
  recorrer(ficha, (n) => tokens(n, false));
  const orden = ['Cabecera', 'Variantes', 'Anatomía', 'Uso', 'Accesibilidad y código'];
  const nombres = ficha.children.map((n) => n.name);
  if (orden.map((o) => nombres.indexOf(o)).some((p, i, a) => p < 0 || (i && p < a[i - 1]))) {
    fallo(`Apartados incompletos o desordenados: ${nombres.join(' · ')}`, ficha);
  }
  if (Math.round(ficha.width) !== 1600) fallo('La ficha no mide 1600 px de ancho', ficha);

  const textosDe = (n) => n.findAllWithCriteria({ types: ['TEXT'] }).map((t) => t.characters);
  const etiqueta = ficha.findOne((n) => n.name === 'Estado' && n.parent.name === 'Título');
  if (!etiqueta || !/^(Borrador|Estable) · \d+\.\d+$/.test(textosDe(etiqueta)[0] || '')) fallo('La etiqueta de estado no sigue «Borrador · 0.1» o «Estable · 1.0»', etiqueta || ficha);

  // Todas las variantes, en las matrices.
  const ini = nombres.indexOf('Cabecera');
  const fin = nombres.indexOf('Anatomía');
  const vistas = new Set();
  for (const s of ficha.children.slice(ini + 1, fin)) {
    for (const i of s.findAllWithCriteria({ types: ['INSTANCE'] })) {
      const c = await i.getMainComponentAsync();
      if (c) vistas.add(c.id);
    }
  }
  Object.entries(variantesPorId).forEach(([id, nombre]) => { if (!vistas.has(id)) fallo('Variante que no aparece en la matriz', { name: nombre, id }); });

  for (const [nombre, rol] of [['Haz', 'color/success'], ['No hagas', 'color/error']]) {
    const t = ficha.findOne((n) => n.name === nombre && n.type === 'FRAME');
    if (!t) { fallo(`Falta la tarjeta «${nombre}»`, ficha); continue; }
    // Por la ruta exacta: el ejemplo puede llevar dentro otra capa llamada «cabecera».
    const cab = t.children.find((n) => n.name === 'texto')?.children.find((n) => n.name === 'cabecera');
    const icono = cab?.children.find((n) => n.type === 'INSTANCE');
    const trazo = icono && solidos(icono.findAllWithCriteria({ types: ['VECTOR'] })[0]?.strokes)[0];
    if (V[trazo?.boundVariables?.color?.id]?.name !== rol) fallo(`El icono de «${nombre}» no usa ${rol}`, icono || t);
    const ej = t.children.find((n) => n.name === 'ejemplo');
    if (!ej?.findAllWithCriteria({ types: ['INSTANCE'] }).length) fallo(`«${nombre}» no tiene un ejemplo hecho con instancias`, t);
  }

  // Texto o piezas cortadas.
  recorrer(ficha, (n) => {
    if (n === ficha || !n.visible || !n.parent.absoluteBoundingBox) return;
    const a = n.absoluteBoundingBox;
    const p = n.parent.absoluteBoundingBox;
    if (a && n.parent.clipsContent && (a.x < p.x - 1 || a.y < p.y - 1 || a.x + a.width > p.x + p.width + 1 || a.y + a.height > p.y + p.height + 1)) fallo('Contenido cortado por su marco', n);
    if (n.type === 'TEXT' && !n.characters.trim()) fallo('Texto vacío', n);
    if (n.placeholder) fallo('Marca de «en construcción» sin quitar', n);
  });
}

// ── Página y documentación ─────────────────────────────────────────────────
const sueltos = pagina.children.filter((n) => n !== ficha && !REVISAR.maestros.includes(n.id));
sueltos.forEach((n) => aviso('Elemento suelto en la página', n));
if (!pagina.name.startsWith('↳ ')) fallo('El nombre de la página no empieza por «↳ »', pagina);
const doc = figma.root.children.find((p) => p.name === 'Documentación');
if (doc) {
  await doc.loadAsync();
  const tabla = doc.findAllWithCriteria({ types: ['FRAME'] }).find((n) => n.name === 'Tabla de componentes');
  const filas = tabla ? tabla.children.filter((f) => f.findAllWithCriteria({ types: ['TEXT'] }).some((t) => t.characters === pagina.name)) : [];
  if (!filas.length) fallo('Falta la fila en la tabla de Documentación', pagina);
}

const resumen = (m) => Object.fromEntries([...m].map(([r, l]) => [r, { veces: l.length, donde: l.slice(0, 6) }]));
return { pagina: pagina.name, correcto: fallos.size === 0, fallos: resumen(fallos), avisos: resumen(avisos) };
