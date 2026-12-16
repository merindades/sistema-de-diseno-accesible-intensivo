// leer-sistema.js · Solo lectura. Devuelve lo que hay HOY en el archivo de Figma:
// páginas, variables, estilos de texto, iconos y componentes, con sus IDs.
// Cómo se usa: pega este archivo entero en use_figma. No hay nada que rellenar.

const paginas = figma.root.children;
const fichas = paginas.filter((p) => p.name.startsWith('↳'));
const maestros = paginas.find((p) => p.name === 'Componentes');
const doc = paginas.find((p) => p.name === 'Documentación');
const avisos = [];
if (!maestros) avisos.push('No encuentro la página «Componentes».');
if (!doc) avisos.push('No encuentro la página «Documentación».');

const colecciones = await figma.variables.getLocalVariableCollectionsAsync();
const variables = await figma.variables.getLocalVariablesAsync();
const estilos = await figma.getLocalTextStylesAsync();

const componentes = {};
const iconos = {};
const fichasLeidas = {};
for (const p of [maestros, ...fichas].filter(Boolean)) {
  await p.loadAsync();
  for (const n of p.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    if (n.type === 'COMPONENT' && n.parent.type === 'COMPONENT_SET') continue;
    if (n.name.startsWith('Icono/')) iconos[n.name] = n.id;
    else componentes[n.name] = { id: n.id, pagina: p.name, variantes: n.type === 'COMPONENT_SET' ? n.children.length : 1 };
  }
  const ficha = p.children.find((n) => n.name === 'Ficha del componente');
  if (ficha) {
    fichasLeidas[p.name] = {
      id: ficha.id,
      ancho: ficha.width,
      apartados: ficha.children.map((n) => n.name).join(' · '),
    };
  } else if (p !== maestros) avisos.push(`${p.name} no tiene «Ficha del componente».`);
}

return {
  paginas: paginas.map((p) => `${p.id} ${p.name}`),
  variables: Object.fromEntries(
    colecciones.map((c) => [c.name, variables.filter((v) => v.variableCollectionId === c.id).map((v) => v.name)]),
  ),
  estilos: estilos.map((s) => s.name),
  iconos,
  componentes,
  fichas: fichasLeidas,
  avisos,
};
