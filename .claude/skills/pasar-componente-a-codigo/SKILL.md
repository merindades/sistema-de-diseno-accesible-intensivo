---
name: pasar-componente-a-codigo
description: Pasa una componente del Figma de Arte Norte a código React con React Aria y la documenta en Storybook, con una historia por variante, pruebas de teclado y de accesibilidad según su patrón de la APG (WAI-ARIA Authoring Practices) y una página de documentación con su especificación. Úsala siempre que se pida crear, programar, implementar o pasar a código o a Storybook una componente del sistema, aunque no se nombre la APG ni las historias: «crea la Casilla en Storybook», «pasa el Enlace a código», «programa el Campo de texto», «haz las historias del Deslizador», «añade el estado Error a Casilla en código». No la uses para dibujar componentes en Figma (para eso está crear-componente-figma), ni para cambiar solo tokens o la configuración.
---

# Pasar una componente de Figma a código

En Arte Norte la accesibilidad no es opcional. Esta receta hace que cada componente siga su patrón de la APG y que lo **demuestre con pruebas**, no solo que lo diga.

La dueña del proyecto es diseñadora y está aprendiendo a programar: escríbele en español y con palabras sencillas. Antes de empezar, lee `AGENTS.md`: nombres, tokens, carpetas y Atomic Design salen de ahí.

## Qué se entrega

En `src/ui/<nivel>/<Nombre>/`:

| Archivo | Qué es |
|---|---|
| `Nombre.ficha.ts` | La especificación: Figma, APG, teclado, ARIA, tokens, variantes. **Se escribe primero** |
| `Nombre.tsx` | El componente, sobre React Aria |
| `Nombre.css` | Sus estilos, solo con tokens |
| `Nombre.stories.tsx` | Una historia por variante de Figma y una prueba por cada línea de teclado y ARIA de la ficha |
| `Nombre.mdx` | La página de documentación, con los bloques de `src/docs/componente/bloques.tsx` |
| `index.ts` | `export { Nombre, type NombreProps } from './Nombre'` |

Y la exportación en `src/ui/index.ts`. Usa **Casilla** (`src/ui/atomos/Casilla/`) como modelo: es la primera hecha con esta receta.

## Pasos

### 1. Leer la componente en Figma

Con el servidor de Figma (file key `KrAoZgQNefWrEZzmOmqxUr`), lee la página ↳ de la componente: ficha, maestro, variantes, propiedades, capas y tokens enlazados. Haz una captura de la ficha y mírala.

Si la componente no existe en Figma, para: primero se diseña (skill `crear-componente-figma`).

### 2. Leer el patrón de la APG (obligatorio, antes de cualquier código)

Lee `references/apg.md` y abre **en ese momento** la página del patrón en https://www.w3.org/WAI/ARIA/apg/patterns/. Copia a la ficha todas las teclas y todos los roles, estados y propiedades. Las opcionales también, marcadas como opcionales.

No escribas el teclado de memoria ni lo copies de otra componente. Si no puedes abrir la APG, para y dilo: sin ese paso no hay garantía.

### 3. Leer React Aria, la versión instalada

Lee los tipos de `node_modules/react-aria-components/dist/types/src/<Componente>.d.ts`. Para saber qué genera, lee también su código en `dist/private/<Componente>.mjs.map`: qué elemento nativo usa y qué `aria-*` pone. Su web puede describir otra versión.

Ejemplo real: en la 1.23, `Checkbox` está obsoleto y lo que se usa es `CheckboxField` con `CheckboxButton`.

### 4. Rellenar la ficha

Rellena `Nombre.ficha.ts` con la forma de `src/docs/componente/ficha.ts`, siguiendo `references/apg.md`. Cada tecla y cada atributo ARIA lleva el nombre de la historia que lo va a probar.

**Si React Aria hace algo distinto de la APG, manda React Aria** (decisión de la dueña). Apúntalo en `diferencias`, explicado para quien no programa. Nunca lo escondas.

### 5. Parar solo si hay dudas

Pregunta, todo junto y con una recomendación, si:

- Figma y la APG se contradicen: por ejemplo, Figma no dibuja un estado que la APG necesita;
- Figma y `AGENTS.md` se contradicen (regla 4 de `AGENTS.md`);
- falta un token o un icono (no se inventan);
- la APG no tiene patrón y no está claro cuál de sus prácticas aplica.

Lo que ya decide `AGENTS.md` no se pregunta. Por ejemplo, el foco siempre se ve, aunque en Figma esté recortado: dilo al entregar.

### 6. Escribir el componente y su CSS

- Props con los nombres de Figma (regla 1 de *Componentes* en `AGENTS.md`). Los estados de React Aria conservan su nombre: `isDisabled`, `isInvalid`, `isSelected`.
- Cada prop con su comentario JSDoc: es la tabla de Controles de Storybook.
- Solo roles y variables. Los estados se pintan con los `data-*` de React Aria: `[data-focus-visible]`, `[data-disabled]`, `[data-invalid]`, `[data-selected]`…
- Foco: `outline: var(--focus-width) solid var(--color-focus)` y `outline-offset: var(--focus-offset)`, donde lo dibuja Figma. Nunca `outline: none`.
- Zona de pulsación de `var(--target-min)`. Desactivado con `var(--opacity-disabled)`.
- Un bloque `@media (forced-colors: active)` si la componente usa fondos para dar información.
- Los iconos nuevos van en `src/ui/atomos/Icono/Icono.tsx`, copiados de Figma y con `aria-hidden`.

### 7. Escribir las historias

Lee `references/historias.md`. Hay dos tipos, en este orden: las variantes de Figma y las pruebas de la ficha.

### 8. Escribir la documentación

Lee `references/documentacion.md`. La página usa los bloques en un orden fijo y lee los datos de la ficha. Así, lo que se documenta es lo mismo que se prueba.

### 9. Revisar, de verdad

Ejecuta, por este orden, hasta que todo pase:

```bash
node .claude/skills/pasar-componente-a-codigo/scripts/revisar.mjs src/ui/<nivel>/<Nombre>
npm run test-storybook
npm run build
npm run lint
```

- `revisar.mjs` compara la componente con su ficha: historias, teclas, ARIA, tokens y bloques. `fallos` tiene que quedar vacío.
- `test-storybook` ejecuta cada historia en Chromium, con su `play` y con axe en modo `'error'`.
- **Comprueba que las pruebas fallan cuando deben.** Rompe a propósito una cosa, por ejemplo quitando el `outline` del foco, mira que la prueba falla y deshazlo. Una prueba que nunca falla no garantiza nada.

Después abre Storybook en el navegador interno, con la configuración `storybook` de `.claude/launch.json`, o `storybook-6007` si el 6006 está ocupado. Mira la página de documentación entera y algunas historias, el panel Accessibility y la consola. Mira las capturas: ninguna prueba ve un texto cortado o una matriz descolocada.

No bajes nunca `a11y.test` a `'todo'` ni desactives reglas de axe para que algo pase. Si una regla falla, se corrige la componente. Si crees que axe se equivoca, pregunta.

### 10. Entregar

En pocas líneas:

- qué has hecho y dónde;
- cuántas historias y pruebas pasan, y cuál rompiste a propósito para comprobarlas;
- las diferencias con la APG y con Figma;
- la **lista de pruebas a mano** de la ficha (VoiceOver, zoom, contraste alto), para que la haga ella: ninguna prueba automática puede oír un lector de pantalla.

Añade la componente a la tabla *Componentes* de `AGENTS.md` si no estaba.

## Reglas que no cambian

- **La ficha va antes que el código.** Sin patrón de la APG leído y copiado, no se escribe el componente.
- **Cada tecla y cada atributo ARIA de la ficha tiene una historia con `play` que lo prueba.**
- **Una historia por cada variante de Figma.**
- **axe en `'error'`**, y nunca se rebaja.
- **Solo tokens.** Las excepciones las aprueba la dueña y quedan comentadas con «Excepción» en el CSS.
- **No cambies otras componentes** que no te han pedido. Si ves un fallo, apúntalo para el final.
