# La ficha del componente

La dibuja `scripts/ficha.js` a partir de `DATOS`. Aquí está el formato y cómo decidir lo que el script no puede decidir.

## Formato de DATOS

```js
const CAS = (props, ancho) => ({ componente: 'Casilla', props, ancho });

const DATOS = {
  paginaId: '1:2',                     // La página ↳, ya creada
  componentes: {                       // Nombre → ID, de leer-sistema.js
    Casilla: '3:4', 'Icono/Correcto': '5:6', 'Icono/Alerta': '7:8', // los dos iconos, siempre
  },
  nombre: 'Casilla',
  estado: 'Borrador · 0.1',
  frase: 'Activa o desactiva una opción que no depende de otras, como «Es para regalo».',
  nota: 'La accesibilidad sale del patrón Checkbox de React Aria y aún no está revisada.',
  variantes: {                         // O una lista, si hay más de una matriz (añade `titulo` a las extra)
    texto: 'Tres marcas por cuatro estados. Propiedades: Marca, Estado, Etiqueta y Texto de error.',
    columnas: ['Normal', 'Foco'],
    filas: [                           // Sin `nombre` si solo hay una fila
      { nombre: 'Marcada', celdas: [CAS({ Marca: 'Marcada' }), CAS({ Marca: 'Marcada', Estado: 'Foco' })] },
    ],
  },
  anatomia: {
    ejemplo: CAS({ Estado: 'Error' }), // Una variante en la que se vean todas las partes
    partes: [
      // capa: la que señala (sin ella, la componente entera) · lado: arriba, abajo, izquierda, derecha
      // donde: punto de la capa, de 0 a 1 (por defecto 0.5, el centro)
      { nombre: 'Caja', capa: 'caja', lado: 'arriba', texto: '24 × 24 px dentro de una zona de 44 px de alto.' },
    ],
  },
  uso: {
    haz: { texto: '…', ejemplos: [CAS()] },
    noHagas: { texto: '…', ejemplos: [CAS(), CAS({ Etiqueta: 'Enmarcado' })], juntos: true }, // pegados, en vertical
  },
  accesibilidad: {
    nombre: '…',
    teclado: [['Tab', 'Lleva el foco a la casilla.'], ['Espacio', 'La marca o la desmarca.']], // o un texto
    estados: '…',
    importar: "import { Casilla } from './ui'",
    codigo: 'Checkbox de React Aria.',
  },
};
```

`props` usa los nombres que se ven en Figma. Para cambiar algo dentro de una componente anidada: `dentro: { cantidad: { Valor: '3' } }`. `ancho` es `'llenar'` o un número en px.

## Decisiones

**Matriz.** Los estados van en columnas y el otro eje en filas. Con cuatro columnas, cada celda deja 244 px; con dos, 568 px.

- Si la componente no cabe pero puede estrecharse, `ancho: 'llenar'` (como Deslizador).
- Si no puede, estados en filas y dos columnas para la otra propiedad (como Campo de texto).
- Si es muy ancha, una por fila y sin `columnas` (como Tarjeta de producto). Entonces pon `apilada: true` en `anatomia` y `apilado: true` en `uso`.

Tienen que aparecer todas las variantes. Las propiedades de sí o no que cambian mucho el aspecto también merecen su fila o su columna.

**Anatomía.** De dos a cinco partes, en orden de lectura, y el contenedor al final. Reparte los números entre arriba y abajo para que no se pisen; el script avisa si ocurre. Si la capa es un texto que ocupa todo el ancho, usa `donde: 0.1` para señalar las letras y no el hueco. Si la parte es pequeña y está dentro de otra (la marca de un círculo), señala la capa que la contiene: el punto mide 7 px y la taparía.

**Uso.** El ejemplo de «No hagas» tiene que mostrar el error de verdad, no repetir el de «Haz».

## Medidas, por si hay que retocar a mano

| Pieza | Valores |
|---|---|
| Ficha | 1600 px; margen y separación entre apartados `space/7`; fondo `color/background/page` |
| Apartado | Separación `space/4`; título en *Título 2* |
| Etiqueta de estado | Borrador: fondo `color/background/card`, texto `color/text/secondary`. Estable: `color/background/success` y `color/success` |
| Matriz | Separación `space/3`; columna de nombres de 176 px; celdas crema con margen `space/5` y `radius/card` |
| Lienzo de anatomía | 720 px; márgenes `space/8` y `space/7`; números de 24 px a 24 px de la componente; guías de 1 px; puntos de 7 px |
| Uso | Dos tarjetas con borde de 1 px `color/border`, separadas `space/5` |
| Accesibilidad y código | Cuatro tarjetas de 720 px, dos por fila, con la misma altura en cada fila |
