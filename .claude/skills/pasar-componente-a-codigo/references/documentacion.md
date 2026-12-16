# Página de documentación

Cada componente tiene una página `Nombre.mdx`, con los bloques de `src/docs/componente/bloques.tsx` en este orden. Todos leen la ficha. Modelo: `src/ui/atomos/Casilla/Casilla.mdx`.

| Orden | Apartado | Bloques |
|---|---|---|
| 1 | Título y resumen | `# Nombre` y `<Resumen ficha={ficha} />`: estado, para qué sirve y enlaces a Figma, la APG y React Aria |
| 2 | Ejemplo y controles | `<Canvas of={S.Normal} />` y `<Controls of={S.Normal} />` |
| 3 | Variantes | `<Matriz columnas={…} filas={…} />`, como la matriz de la ficha de Figma |
| 4 | Anatomía | `<Anatomia ficha={ficha}>` con la `<Story>` en la que se ven todas las partes |
| 5 | Tokens | `<Tokens ficha={ficha} />` |
| 6 | Uso | `<Uso ficha={ficha} haz={<Story of={S.UsoHaz} />} noHagas={<Story of={S.UsoNoHagas} />} />` |
| 7 | Accesibilidad | `<Patron />`, `### Teclado` con `<Teclado />`, `### Roles, estados y propiedades` con `<Aria />`, `### Diferencias con la APG` con `<Diferencias />`, y `<PruebaManual />` |
| 8 | En código | Una frase sobre la base de React Aria, un `<Source>` con dos o tres usos reales y `<FigmaACodigo ficha={ficha} />` |

```mdx
import { Canvas, Controls, Meta, Source, Story } from '@storybook/addon-docs/blocks'
import { Anatomia, Aria, Diferencias, FigmaACodigo, Matriz, Patron, PruebaManual, Resumen, Teclado, Tokens, Uso } from '../../../docs/componente/bloques'
import { ficha } from './Nombre.ficha'
import * as S from './Nombre.stories'

<Meta of={S} />
```

## Cómo se escribe

- Los textos salen de la ficha de Figma: la misma frase de *para qué sirve* y los mismos Haz y No hagas.
- Frases cortas, en español, sin jerga. Si hace falta una palabra técnica, se explica la primera vez.
- No repitas a mano lo que ya dibuja un bloque, como la tabla del teclado o la de tokens. Si algo no cabe en la ficha, escríbelo en MDX debajo del bloque.
- Usa el ejemplo de código con datos de la tienda: «Es para regalo», «Quitar de la cesta: Arco».

## Si un bloque no basta

Los bloques son comunes a todas las componentes. Si una necesita algo nuevo, añádelo a `bloques.tsx` y `bloques.css`, solo con tokens y para todas, no dentro de su MDX. Explícalo al entregar.
