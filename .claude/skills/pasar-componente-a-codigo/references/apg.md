# De la APG a la ficha

La APG (WAI-ARIA Authoring Practices Guide, del W3C) dice cómo tiene que comportarse cada tipo de control: qué teclas usa y qué roles, estados y propiedades anuncia. Todos sus patrones tienen las mismas secciones. Las que importan aquí son **Keyboard Interaction** y **WAI-ARIA Roles, States, and Properties**.

Índice: https://www.w3.org/WAI/ARIA/apg/patterns/

## Qué patrón corresponde a cada componente

Compruébalo siempre en el índice: puede haber cambiado.

| Componente | Patrón de la APG |
|---|---|
| Botón | [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) |
| Casilla | [Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) |
| Botón de opción, Grupo de opciones | [Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) |
| Deslizador | [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) |
| Campo de cantidad | [Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) |
| Diálogo de confirmación | [Alert and Message Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/), y [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) para el foco |
| Enlace | [Link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) |
| Interruptor | [Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) |
| Pestañas | [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) |
| Desplegable, Acordeón | [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) |
| Selector | [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) o [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), según si se escribe |
| Menú | [Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) |
| Migas de pan | [Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) |
| Información emergente | [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) |

**Sin patrón propio** (`patron: null` y se explica en `sinPatron`):

| Componente | Qué se sigue |
|---|---|
| Campo de texto | Un `input` nativo: [Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) para la etiqueta, la ayuda y el error |
| Aviso | Región viva con `role="status"`. Es distinto del patrón [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/), que interrumpe; explica por qué no se usa |
| Tarjeta de producto | Composición: cada pieza sigue su patrón. [Structural Roles](https://www.w3.org/WAI/ARIA/apg/practices/structural-roles/) para el contenedor |

## Cómo se copia a la ficha

1. **Teclado.** Una fila por tecla de *Keyboard Interaction*, incluido Tab: dónde entra el foco y qué se salta. Las opcionales también, con «(opcional en la APG)». Si React Aria no la tiene, va también a `diferencias`.
2. **Roles, estados y propiedades.** Una fila por cada línea de la sección: rol, cada estado (`aria-checked`, `aria-expanded`…), nombre accesible, `aria-describedby`… En `cuando`, di cuándo aparece y quién lo pone. Si lo pone un elemento nativo, dilo: «input type="checkbox" nativo».
3. **Estados de Figma que la APG no menciona**, como Error o Desactivado: también tienen su fila. Error: `aria-invalid` y `aria-describedby` hacia el texto de error. Desactivado: `disabled`, y que no recibe foco.
4. **Nombre accesible.** Sale de la ficha de Figma (*Accesibilidad y código*). Si la APG pide además un nombre para el grupo, apúntalo.
5. **Diferencias con React Aria.** Comprueba en su código instalado qué genera. Cada diferencia lleva tres columnas: el tema, lo que dice la APG y lo que hace React Aria (que es lo que usamos). Escríbelas para que se entiendan sin programar.
6. **Prueba a mano.** Qué tiene que anunciar VoiceOver (Cmd + F5) al llegar con Tab y al usar cada tecla; el zoom al 200 %; el modo de contraste alto. Ninguna prueba automática lo comprueba.

## Avisos de la propia APG

- **Mejor sin ARIA que con ARIA mal puesta.** Usa el elemento nativo siempre que exista; React Aria ya lo hace casi siempre.
- **Un rol es una promesa.** Poner un rol no añade teclado: hay que programarlo y probarlo.
- Sus ejemplos no se han probado con todas las combinaciones de navegador y lector de pantalla. Por eso existe la prueba a mano.
