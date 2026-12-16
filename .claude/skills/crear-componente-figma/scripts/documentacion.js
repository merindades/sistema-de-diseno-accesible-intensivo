// documentacion.js · Añade la fila del componente a la tabla «De Figma a código»
// de la página Documentación. Si la fila ya existe, no hace nada.
// Cómo se usa: rellena FILA y pega este archivo entero en use_figma.

const FILA = {
  figma: '',  // Nombre en Figma: 'Deslizador'
  codigo: '', // Nombre en código: 'Deslizador'
  base: '',   // Base de React Aria: 'Slider'
  pagina: '', // Página: '↳ Deslizador'
};

const valores = [FILA.figma, FILA.codigo, FILA.base, FILA.pagina];
if (valores.some((v) => !v)) throw new Error('Faltan datos en FILA');
const pagina = figma.root.children.find((p) => p.name === 'Documentación');
if (!pagina) throw new Error('No encuentro la página «Documentación»');
await figma.setCurrentPageAsync(pagina);
const tabla = pagina.findAllWithCriteria({ types: ['FRAME'] }).find((n) => n.name === 'Tabla de componentes');
if (!tabla) throw new Error('No encuentro la «Tabla de componentes»');

const existente = tabla.children.find((f) => f.name === FILA.figma);
if (existente) return { filaId: existente.id, creada: false, motivo: 'La fila ya existía' };

const modelo = tabla.children[tabla.children.length - 1];
const textosModelo = modelo.findAllWithCriteria({ types: ['TEXT'] });
if (textosModelo.length !== 4) throw new Error(`La última fila tiene ${textosModelo.length} textos y esperaba 4`);
await Promise.all(textosModelo.map((t) => figma.loadFontAsync(t.fontName)));

const fila = modelo.clone();
fila.name = FILA.figma;
tabla.appendChild(fila);
fila.findAllWithCriteria({ types: ['TEXT'] }).forEach((t, i) => {
  t.characters = valores[i];
  t.name = valores[i];
});
return { filaId: fila.id, creada: true, filas: tabla.children.map((f) => f.name) };
