---
name: crear-componente-figma
description: Crea componentes nuevas del sistema de diseño Arte Norte en Figma, con su maestro, su «Ficha del componente» y su fila en Documentación. Úsala siempre que se pida crear, diseñar, dibujar o añadir una componente (o un componente) en Figma o en el sistema de diseño, aunque no se nombre la ficha: «créame un interruptor», «nos falta un selector», «haz la ficha de…», «documenta esta componente en Figma», «añade el estado Cargando al Botón en Figma». No la uses para pasar a código o a Storybook algo que ya existe en Figma, ni para diseñar pantallas.
---

# Crear una componente en el Figma de Arte Norte

Todas las componentes de este sistema siguen el mismo patrón. Esta receta lo reproduce para que una componente nueva no se distinga de las que ya hay.

**Archivo:** file key `KrAoZgQNefWrEZzmOmqxUr`. La dueña es diseñadora y está aprendiendo a programar: escríbele en español y con palabras sencillas.

## Qué se entrega

1. Una **página** `↳ Nombre`, detrás de la última ↳ y antes de *Documentación*.
2. En ella, la **«Ficha del componente»** en (0, 0) y el **maestro** en (1760, 0).
3. Una **fila** en la tabla «De Figma a código» de *Documentación*.

La skill llega hasta Figma. El código es otro paso: se ofrece al final y solo se hace si lo pide.

## Pasos

### 1. Preparar

- Carga las guías oficiales de Figma, `figma-use` y `figma-generate-library` (como skill, o con `get_figma_skill`). Explican cómo funciona `use_figma`; si contradicen esta receta en nombres o estructura, manda esta receta.
- Abre una sesión con `create_session` y usa su `sessionId` en todas las llamadas.
- Ejecuta `scripts/leer-sistema.js`. Te da los IDs y nombres de hoy: no los copies de ningún documento, porque pueden haber cambiado.
- Mira con `get_screenshot` la ficha de la componente más parecida. **Figma es la fuente de verdad:** si sus fichas ya no se parecen a lo que describe esta skill, dilo y propón actualizar la skill antes de seguir.

Los scripts se usan así: lee el archivo, rellena la constante de arriba y pega el contenido entero en `use_figma`.

### 2. Comprobar que hace falta

Compara la petición con las componentes que existen. La regla 2 de *Documentación* dice: «Si falta una variante, se añade al componente; no se dibuja aparte». Si ya existe o basta con una variante o una propiedad, dilo y propón eso.

Para ampliar una componente existente, cambia el maestro y solo las partes afectadas de su ficha. `ficha.js` no sirve aquí: se niega a pisar una ficha que ya existe.

### 3. Definir

Decide, y tenlo escrito antes de dibujar:

- **Nombre** en Figma y en código, y **nivel** de Atomic Design (tabla en `AGENTS.md`).
- **Base de React Aria.** Consulta su documentación y el patrón de la guía ARIA (APG) para el teclado, los roles y el nombre accesible. No los escribas de memoria: de aquí sale lo que luego se programa.
- **Ejes y estados.** Normal, Sobre, Foco y Desactivado en todo control; Error si recoge datos. Si un estado no tiene sentido, la ficha dice por qué.
- **Propiedades, partes y textos**, con `references/textos.md`.

### 4. Parar solo si hay dudas

La dueña prefiere que sigas sin pedir permiso cuando todo está claro. Pregúntale, con una recomendación, si:

- falta un token o un icono (no se inventan: se proponen);
- se solapa con otra componente;
- hay dos diseños razonables que se verían distintos;
- salen más de 30 variantes;
- Figma, `AGENTS.md` y esta skill se contradicen.

Junta todas las dudas en una sola pregunta.

### 5. Guardar una versión

`save_file_version` con el título «Antes de crear: Nombre». Es el punto de vuelta atrás.

### 6. Crear la página y el maestro

Lee `references/maestro.md`. Usa las funciones de `scripts/maestro.js`: ya enlazan los tokens y dibujan bien el anillo de foco.

### 7. Crear la ficha

Lee `references/ficha.md`, rellena `DATOS` y ejecuta `scripts/ficha.js`. Si devuelve `avisos`, corrige `DATOS`, borra la ficha que acabas de crear y vuelve a ejecutarlo.

### 8. Añadir la fila

Ejecuta `scripts/documentacion.js`.

### 9. Revisar

- Ejecuta `scripts/auditar.js`. `fallos` tiene que quedar vacío. De cada aviso, arréglalo o explica por qué se queda.
- Haz una captura de la ficha y otra del maestro, y **míralas**: textos cortados, números de anatomía que señalan mal, estados que no se distinguen, ejemplos que no explican su frase. El script no ve nada de esto.

Si un fallo es en realidad una decisión de la dueña, no cambies el script para que calle: cuéntaselo.

### 10. Entregar

En pocas líneas: enlace a la página (`…?node-id=…`), captura, qué variantes y propiedades tiene, qué has decidido tú y qué queda sin revisar. Guarda una versión «Nueva componente: Nombre · Borrador 0.1».

Ofrece el siguiente paso: pasarla a código según `AGENTS.md`, que incluye añadirla a sus tablas.

## Reglas que no cambian

- **Nace como «Borrador · 0.1»**, con la nota de que su accesibilidad no está revisada. Pasar a «Estable · 1.0» lo decide la dueña.
- **Solo roles y variables.** Excepción suya: el borde de los controles es de **1 px sin variable**, como en la mayoría. Las cajas y círculos que se marcan (Casilla, Botón de opción) sí usan `border/width` (2 px), para verse como pareja en un formulario.
- **Instancias, nunca copias dibujadas**, en la ficha y dentro de otras componentes.
- **No corrijas componentes que no te han pedido.** Si ves un fallo, apúntalo para el final.

## Por qué no basta con copiar una ficha antigua

Las fichas actuales tienen diferencias entre ellas. Estas son las versiones buenas:

| Tema | Versión buena | No copies de |
|---|---|---|
| Desactivado | `opacity/disabled` enlazada | Botón, Campo de cantidad (40 % a mano), Campo de texto, Deslizador (cambian el color) |
| Lugar del maestro | En su página ↳ | Botón, Diálogo (en *Componentes*) |
| Iconos de Uso | `color/success` y `color/error` | Campo de texto, Deslizador (negros) |
| Fondo del conjunto | `color/background/page` | Los grises escritos a mano |
| Orden de variantes | Cuadrícula, estados en columnas | Casilla (descolocadas) |
| Anillo de foco | Se ve en todas las variantes | Casilla marcada e indeterminada (la caja lo recorta) |
