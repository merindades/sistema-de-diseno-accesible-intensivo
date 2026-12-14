# Arte Norte · Sistema de diseño · Guía para agentes de IA

Instrucciones para cualquier asistente de código (Claude Code, Codex, Cursor…) que trabaje en este proyecto.

## Qué es este proyecto

Librería de componentes del sistema de diseño **Arte Norte** (tienda de arte en línea), hecha con **React + TypeScript** y documentada en **Storybook**.
La dueña del proyecto es diseñadora y está aprendiendo a programar dentro de un curso.

- Responde y escribe la documentación **en español**.
- Explica los pasos técnicos con lenguaje sencillo y sin dar nada por sabido.
- Haz tú el trabajo técnico siempre que puedas, en vez de pedirle que ejecute comandos.

## Reglas de oro

1. **El diseño es la fuente de verdad y está en Figma.**
   Archivo: [Arte Norte · Sistema de diseño](https://www.figma.com/design/KrAoZgQNefWrEZzmOmqxUr/Arte-Norte-%C2%B7-Sistema-de-dise%C3%B1o--Copy-?node-id=279-18) (file key `KrAoZgQNefWrEZzmOmqxUr`).
   Páginas clave: *Fundamentos* (color, tipografía, espacio y forma), *Documentación* (reglas y correspondencia Figma → código) y una página por componente, marcada con ↳.
2. **Usamos siempre los mismos nombres que en Figma**, tanto en los tokens como en los componentes y en sus propiedades.
3. **Solo se usan tokens**: nada de valores en crudo ni medidas escritas a mano (ni `#hex`, ni `px`, ni `rem` sueltos en los componentes).
4. **Si el código y Figma no coinciden, pregunta antes de cambiar nada.** Describe la diferencia y espera una respuesta; no la "arregles" por tu cuenta ni en el código ni en Figma.

## Tokens

Los tokens están en `src/tokens/tokens.css` y salen de las tres colecciones de variables de Figma:

| Colección en Figma | Qué contiene | Ejemplo en CSS |
|---|---|---|
| **Paleta** | Colores en bruto | `--crema-100` |
| **Roles** | Para qué se usa cada color; apuntan a Paleta | `--color-action` |
| **Medidas** | Espacio, radios, foco, tamaños de letra, opacidad, bordes | `--space-4` |

**Cómo se traducen los nombres** (regla de la página *Documentación* de Figma): la barra se cambia por un guion y se añaden dos guiones delante.
`color/background/card` → `--color-background-card` · `space/4` → `--space-4` · `crema-100` → `--crema-100`

- **Los componentes usan siempre un rol, nunca un color de Paleta.** `var(--color-action)` sí; `var(--tinta-900)` no.
- Los estilos de texto de Figma (Título 1, Cuerpo…) están en el mismo archivo como tokens `--text-*` y clases `.text-*`. Ver la cabecera del archivo para los valores que no tienen variable en Figma.
- `tokens.css` se carga en Storybook desde `.storybook/preview.tsx`.
- Si Figma cambia, se actualiza `tokens.css` leyendo las variables de Figma; no se inventan tokens nuevos.

## Tecnología

| Pieza | Versión | Para qué |
|---|---|---|
| Node.js / npm | 26 LTS / 11 | Ejecutar todo |
| Vite | 8 | Servidor de desarrollo y build |
| React | 19 | Componentes |
| React Aria | — (aún no instalado) | Base accesible de los componentes, según Figma |
| TypeScript | 7 (`tsc`) + 6 (para Storybook) | Tipos |
| Storybook | 11 (`@storybook/react-vite`) | Catálogo y documentación de componentes |
| Addons | `addon-docs`, `addon-a11y` | Documentación automática y revisión de accesibilidad |
| Inter | `@fontsource-variable/inter` | Tipografía del sistema |

## Comandos

```bash
npm run storybook        # Storybook en http://localhost:6006
npm run build-storybook  # Storybook estático en storybook-static/
npm run build            # Comprueba tipos (tsc) y compila
npm run lint             # Revisión de código con oxlint
```

**Storybook se abre en el navegador interno de Claude Code**, no desde la Terminal: usa la configuración `storybook` de `.claude/launch.json`.
Antes de arrancarlo, comprueba que el puerto 6006 está libre para no lanzar dos a la vez.

## Estructura

```
.storybook/
  main.ts            # Dónde buscar historias y qué addons cargar
  preview.tsx        # Configuración global: addons, tokens y fuente
src/
  tokens/
    tokens.css       # Variables de Figma convertidas a CSS
  docs/              # Páginas de documentación de Storybook (Fundamentos…)
  ui/                # Componentes del sistema (uno por carpeta), como indica Figma
  stories/           # Ejemplos que generó Storybook: solo de referencia, se pueden borrar
```

## Componentes

La página *Documentación* de Figma fija qué componente de código corresponde a cada componente de Figma y en qué se basa de React Aria:

| Figma | Código | Base de React Aria |
|---|---|---|
| Botón / Botón de peligro | `Boton` | `Button` |
| Diálogo de confirmación | `Dialogo`, `DisparadorDialogo` | `Dialog` + `Modal`, con `role="alertdialog"` |
| Campo de cantidad | `CampoCantidad` | `NumberField` |
| Aviso | `Aviso` | Región viva con `role="status"` |
| Enlace | `Enlace` | `Link` |
| Casilla | `Casilla` | `Checkbox` |
| Tarjeta de producto en la cesta | Composición de `CampoCantidad` y `Boton` | `NumberField` + `Button` |
| Campo de texto | `CampoTexto` | `TextField` |
| Deslizador | `Deslizador` | `Slider` |

Cada componente va en su propia carpeta:

```
src/ui/Boton/
  Boton.tsx          # El componente
  Boton.css          # Sus estilos, solo con tokens
  Boton.stories.tsx  # Sus historias en Storybook
  index.ts           # export { Boton } from './Boton'
```

Normas:

1. **Nombres de Figma.** El nombre del componente es el de la tabla de arriba. Las props y sus valores se llaman como las propiedades y variantes del componente en Figma. Lee la ficha ↳ del componente antes de empezar.
2. **Props tipadas** con una `interface` y un comentario JSDoc en cada prop; Storybook usa esos comentarios en la tabla de Docs.
3. **Solo tokens en el CSS**: colores con roles (`--color-*`), espacios con `--space-*`, radios con `--radius-*`, etc.
4. **Historias**: una por cada variante o estado de Figma (por defecto, desactivado, error…), con `tags: ['autodocs']`.
5. **Exporta** cada componente nuevo desde `src/ui/index.ts`.

## Accesibilidad (obligatoria)

- Todo control tiene **nombre accesible**; cuál es y de dónde sale lo indica la ficha del componente en Figma.
- Revisa el panel **Accessibility** de Storybook en cada historia nueva y corrige lo que marque.
- Contraste mínimo WCAG AA: 4.5:1 para texto normal y 3:1 para texto grande, iconos y bordes.
- Foco visible siempre: contorno de `--focus-width` con `--color-focus`, separado `--focus-offset`. No se quita nunca.
- Área de pulsación mínima: `--target-min` (44 × 44 px).
- Controles desactivados con `--opacity-disabled`.

## Cómo trabajar

- Después de crear o cambiar un componente, ábrelo en Storybook y comprueba que se ve bien y que no hay errores en la consola.
- Ejecuta `npm run build` antes de dar un cambio por terminado.
- No subas versiones de dependencias ni cambies la configuración de Storybook o TypeScript sin explicar por qué.

## Notas técnicas

- Node está instalado en `/usr/local/bin`. Si `node` no aparece, añade esa ruta al `PATH`.
- `typescript` apunta a TypeScript 6 (`npm:@typescript/typescript6`) porque Storybook lo necesita para leer las props. El comando `tsc` usa TypeScript 7 (`@typescript/native`). Mantén las dos entradas.
- `@storybook/addon-vitest` está instalado, pero los tests de componentes aún **no están configurados**: el botón "Run tests" de Storybook no funciona todavía.
