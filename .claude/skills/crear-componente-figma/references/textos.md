# Cómo se escriben los textos

Frases cortas, en presente y sin tecnicismos, salvo en *Estados* y *En código*. Se habla de «quien compra», no de «el usuario». Los ejemplos salen de la tienda: obras, cesta, precio; «Arco», de Lucía Vera, 1.340 €. Los textos de interfaz van entre «comillas angulares», y las cifras de pantalla en px.

| Texto | Cómo se escribe | Ejemplo |
|---|---|---|
| **Frase** | Empieza por un verbo y dice para qué sirve. Si se confunde con otra componente, di cuándo usar la otra | «Lanza una acción en la página: pagar, quitar, confirmar. Si lleva a otra página, usa Enlace.» |
| **Nota** | Fija mientras sea borrador | «La accesibilidad sale del patrón Slider de React Aria y aún no está revisada.» |
| **Variantes** | Cuántas hay y, después, «Propiedades: …» con todas | «Cinco estados, con o sin texto de ayuda. Propiedades: Estado, Con ayuda, Etiqueta, Valor, Ayuda y Error.» |
| **Anatomía** | Nombre de la parte y una o dos frases: si es opcional, qué hace, cuánto mide | **Etiqueta.** «Es el nombre accesible. Pulsarla también marca la casilla.» |
| **Haz** | Una recomendación y su motivo | «Di qué ha pasado y con qué. El icono y el texto dicen el tipo; el color solo acompaña.» |
| **No hagas** | El error más probable y la salida correcta | «No lo uses para informar sin pedir una decisión: para eso está Aviso.» |
| **Nombre accesible** | De dónde sale el nombre, con un ejemplo. Si se repite en una lista, cómo se distingue | «La etiqueta visible: «Es para regalo». Pulsar la etiqueta también marca la casilla.» |
| **Teclado** | Una fila por tecla. Teclas en español: Tab, Mayús + Tab, Intro, Espacio, Esc, Flechas, Inicio, Fin | Tab · «Lleva el foco a la casilla.» |
| **Estados** | La lista de estados y lo que cambia para un lector de pantalla | «En Error el campo lleva aria-invalid y el mensaje tiene icono y texto.» |
| **En código** | El `import` y la base de React Aria, con lo que aporta | «Slider de React Aria: da a cada tirador su rol, sus valores y el teclado.» |

Antes de dibujar, comprueba que:

- la frase de *Variantes*, la tarjeta *Estados* y el maestro dicen lo mismo;
- no prometes nada que React Aria no haga;
- cualquier componente que nombres existe en el sistema. Si no existe, dilo al entregar.
