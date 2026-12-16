# Cómo se construye el maestro

## Página

```js
const p = figma.createPage();
p.name = '↳ Nombre';
const fichas = figma.root.children.filter((x) => x.name.startsWith('↳') && x.id !== p.id);
figma.root.insertChild(figma.root.children.indexOf(fichas[fichas.length - 1]) + 1, p);
p.backgrounds = [{ type: 'SOLID', color: { r: 0.96, g: 0.96, b: 0.96 } }]; // gris del lienzo, como las demás
```

Después, en otra llamada, el maestro. Así, si algo falla, la página no se duplica.

## Orden de trabajo

1. Pega `scripts/maestro.js` y, debajo, el código de tu componente.
2. Dibuja una función que reciba los valores de cada eje y devuelva la variante ya hecha. Todas salen de la misma función, y por eso son coherentes.
3. `conjunto(nombre, variantes, { columnas: 'Estado' })` las une, las ordena y coloca el conjunto en (1760, 0).
4. Añade las propiedades con `propiedad(...)`.
5. Escribe la descripción.

## Qué token va en cada sitio

| Para | Token |
|---|---|
| Fondo del control | `color/background/page`; si es la opción elegida o la acción principal, `color/action` |
| Texto e icono encima de `color/action` | `color/on-action` |
| Etiqueta y valor | `color/text/primary`, estilo *Cuerpo* |
| Etiqueta de un campo | `color/text/primary`, estilo *Botón* |
| Ayuda | `color/text/secondary`, estilo *Pequeño* |
| Mensaje de error | `color/error`, estilo *Pequeño*, con icono o con texto: nunca solo color |
| Borde | `color/border`; en Sobre, `color/text/primary`; en Error, `color/error` |
| Grosor del borde | 1 px sin variable (`borde`). En cajas y círculos que se marcan, `border/width`, 2 px (`bordeMarca`) |
| Separación entre piezas | `space/1` a `space/3` |
| Esquinas | `radius/control` en controles, `radius/card` en tarjetas y diálogos |
| Zona de pulsación | `minHeight` (y `minWidth`, si puede ser estrecho) con `target/min` |

`color/text/tertiary` sobre crema no llega al contraste AA: no lo uses en texto que haya que leer.

Los círculos y píldoras no tienen variable de radio. Usa una elipse, que no la necesita, en lugar de escribir un radio a mano.

## Estados

| Estado | Cómo se dibuja |
|---|---|
| Normal | La base |
| Sobre | Un cambio visible y pequeño: borde más oscuro o fondo `color/background/card`. Tiene que notarse sobre blanco y sobre crema. Si el control ya está relleno (opción elegida), el borde no se ve: cambia la marca, como en Botón de opción, donde el punto crece de 10 a 14 px |
| Foco | Igual que Normal, más el anillo |
| Desactivado | Igual que Normal, con la opacidad de **toda** la variante enlazada a `opacity/disabled` |
| Error | Borde `color/error`. El texto de error va donde diga React Aria: en el control (Casilla, Campo de texto) o en su grupo (Botón de opción) |

El nombre del estado concuerda con la componente: «Desactivado» en Botón, «Desactivada» en Casilla.

**Anillo de foco:** lo dibuja `anillo(padre, radio)`. Es una capa «foco» a 2 px del control y de 3 px de grosor, que crece con él. El marco que la contiene necesita `clipsContent = false`, y también sus padres; si no, el anillo desaparece sin avisar, que es lo que pasa hoy en Casilla marcada.

## Propiedades

| Tipo | Cuándo | Ejemplos del sistema |
|---|---|---|
| Variante | Cambia el aspecto y las opciones se excluyen | `Estado`, `Variante`, `Tipo`, `Marca` |
| Texto | Un texto que se escribe | `Texto`, `Etiqueta`, `Valor`, `Ayuda` |
| Sí o no | Una parte que aparece o desaparece | `Mostrar icono`, `Con ayuda`, `Se puede cerrar` |
| Intercambio | Un icono u otra componente | `Icono` |

- Reutiliza los nombres que ya existen: en código serán las props.
- Nunca una variante por icono ni por texto.
- Si los ejes multiplicados pasan de 30 variantes, separa la componente, como Botón y Botón de peligro, o convierte un eje en propiedad.

## Capas

En minúscula, en español y por su papel: `etiqueta`, `caja`, `campo`, `valor`, `ayuda`, `icono`, `foco`. La anatomía de la ficha las busca por ese nombre. Las piezas que ya son componentes entran como instancias.

## Descripción

Aparece al seleccionar la componente en Figma. Una fórmula fija:

> Para qué sirve, en una frase. En código: Nombre (Base de React Aria).

Ejemplo: «Activa o desactiva una opción que no depende de otras. En código: Casilla (Checkbox de React Aria).»

## Si falta un icono

Están en la página *Componentes*: 24 × 24 px, trazo de 2 px con rol de color y nombre `Icono/Nombre`. Es una duda del paso 4: propón el icono y espera respuesta antes de añadirlo.
