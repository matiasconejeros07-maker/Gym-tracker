# APULSO

App de analítica de gimnasio. Un solo archivo, `index.html`: HTML, CSS y JS vanilla,
sin compilación ni dependencias. Los datos viven en `localStorage` del navegador.
Interfaz en español, para Chile.

## El listón

> **"Somos exitosos y apuntamos a lo más alto."** — Matías

Esa frase manda en cada decisión de diseño. Nada que se vea hecho a medias, genérico
o de relleno: si un icono, una animación o una pantalla no aguanta la comparación con
una app de pago, no entra. Cuando dudes entre "suficiente" y "impecable", impecable.

## Cómo trabajar aquí

- **Pregunta antes de cada cambio de fondo.** Enseña la propuesta renderizada —una
  captura, una lámina comparando lo de ahora con lo nuevo— y espera el visto bueno
  antes de tocar la app. Vale para iconos, animaciones, colores y maquetación.
- **No inventes por tu cuenta.** Un cambio no pedido, aunque parezca mejora, se
  propone; no se aplica.
- **Nunca borres datos del usuario.** Está usando la app de verdad mientras se
  edita. Hay copias automáticas en `localStorage` y exportación a JSON: no las rompas.
- **Mide, no supongas.** Contraste, simetría, memoria de las capas, tiempos: todo
  eso se comprueba con una prueba real en el navegador antes de decir que está bien.

## El formato: chapa de cristal

Es el lenguaje visual de la app, definido por la lámina de emblemas que aprobó
Matías. Vive en la clase `.glass` de `index.html`: cristal cian con la luz desde
arriba a la izquierda, media luna de brillo en esa esquina, fondo hondo abajo a la
derecha, bisel luminoso justo por dentro del canto y halo de neón. `--s` es el lado
en píxeles y todos los grosores salen de ahí. Los demás colores se sacan girando el
matiz (`glassToneStyle`), nunca con desenfoques.

Los emblemas del avatar (`emblemas/*.webp`) son los glifos exactos de esa lámina,
separados de su cristal. No se redibujan ni se sustituyen sin que él lo pida.

## Tus datos y el plan inicial

Matías usa la app de verdad mientras se edita: tiene rutinas, ejercicios y entrenos
propios. Todo cambio es **aditivo** y se prueba contra un estado realista suyo antes
de publicar (ver `planEligible`, `routinesAreFactory` y `applyPlan` en `index.html`).

- El plan por objetivo y días (`buildPlan`) solo se ofrece a quien no tiene **nada**
  propio: `!onboarded`, sin entrenos y `contentScore(state) === 0`.
- `applyPlan` nunca borra ni modifica lo del usuario: sustituye las tres rutinas de
  fábrica solo si siguen **exactamente** como vinieron; en cualquier otro caso añade
  el plan al lado. Los ejercicios que faltan se crean en la biblioteca, no como
  «propios».
- Las rutinas y ejercicios que vengan de un plan llevan `fromPlan`/`custom:false`.
- Los scripts de prueba que recorren el cuestionario deben saltar los pasos 5 y 6
  (`[data-action="ob-skip-plan"]`).

## Rendimiento en iPhone (no lo deshagas)

Safari mata la pestaña por memoria si la página pide texturas grandes, y ampliar con
los dedos multiplica ese coste por el cuadrado del zoom. Por eso:

- **Nada de `filter: blur()` en capas grandes.** Un desenfoque reserva una textura
  del tamaño del elemento más el radio por los cuatro lados. Los resplandores se
  pintan con `radial-gradient`.
- **Nada de `mix-blend-mode`, `drop-shadow` ni desenfoques repetidos** en
  elementos de lista (las chapas de ejercicio son decenas). El brillo va dentro
  del SVG, con degradados. Los filtros de color (`hue-rotate`, `saturate`,
  `brightness`) sí se permiten en las chapas de cristal: no agrandan la capa ni
  la desenfocan, y medido en la biblioteca de ejercicios, con 40 chapas teñidas
  en pantalla, el navegador sigue con las mismas 12 capas que sin ellas.
- **`backdrop-filter` solo donde se note**, y con radio corto. La barra inferior
  no lo lleva: su fondo es casi opaco para que no se lea el contenido detrás.
- **Nada de animaciones infinitas dentro de un SVG** (opacidad, trazo o color de un
  `<g>` o `<path>`): Safari repinta el dibujo entero en cada cuadro. Lo que late va en
  una lámina aparte y se anima la lámina (ver `.anat-lit` en `anatomySVG`). Chromium
  no lo delata: se mide con WebKit (`webkit2gtk-driver` en Ubuntu).
- **Nada de mandar sobre un `<video>` en cada cuadro** (`playbackRate`, `currentTime`,
  `play`): en iPhone se queda pegado. La figura de la serie guiada la dibuja `tpFilm`
  en un lienzo, con los cuadros del mp4 y el reloj; el `<video>` es solo respaldo.
- Las cinco secciones de la barra quedan maquetadas al salir (`content-visibility:
  hidden`), no en `display:none`: no asumir que una sección oculta no tiene medidas.
- Al ampliar, `visualViewport.scale > 1` pone la clase `zoomed` en el `body` y el CSS
  apaga fondos animados y desenfoques hasta que se suelte el pellizco.

## Reloj y descansos

El descanso se guarda como **el instante en que termina** (`session.restEndsAt`), no
como segundos que se restan: un contador por tics se congela cuando el sistema
suspende la pestaña. Todo se calcula contra el reloj del sistema y se resincroniza en
`visibilitychange`, `pageshow` y `focus`.

## Zoom automático

Los campos llevan 16px como mínimo en pantallas táctiles y lo pulsable lleva
`touch-action: manipulation`. **No se toca `user-scalable`:** el pellizco del usuario
tiene que seguir funcionando; lo que se apaga es el zoom que hace iOS solo.

## Pruebas

En el directorio de trabajo de la sesión hay scripts de Playwright (`auditoria.js`,
`extras.js`, `fondo.js`, `intensity.js`, `respaldo.js`, `symmetry.js`…). Se lanzan con
`node <script>.js` y recorren la app de verdad. Antes de subir nada: pasarlos y
comprobar que no hay errores de consola.

## Publicar

Al fusionar en `main`, GitHub Pages publica solo, en cerca de un minuto. Fusionado no es
publicado: comprobar que existe un despliegue `success` del commit nuevo antes de decir
que ya está.
