import {
  GraphEdge,
  GraphNode,
  GraphRegion,
  LessonBlock,
  OVA,
} from '../types/ova';
import {
  EXERCISES_JS_401,
  EXERCISES_JS_402,
  EXERCISES_JS_403,
  EXERCISES_JS_404,
} from './exercisesOva4';

// ============================================================================
// OVA 4: MANIPULACIÓN DEL DOM EN JAVASCRIPT (ESTÁNDAR MODERNO 2026 · VANILLA JS)
// 4 Lecciones Claras y Prácticas + 2 Diagramas SVG + 2 Laboratorios Interactivos
// + 8 Casos de Industria + 4 Guías de Errores Comunes + 40 Ejercicios + 16 Quices
// ============================================================================

export const BLOCKS_JS_401: LessonBlock[] = [
  {
    id: 'blk-js401-1',
    type: 'heading',
    title: '1. ¿Qué es el DOM? Explicado de Forma Simple',
    content: '1. ¿Qué es el DOM? Explicado de Forma Simple',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-2',
    type: 'text',
    content:
      'En palabras simples, el **DOM (Document Object Model)** es el **árbol vivo de objetos** que el navegador crea en memoria cuando abre una página HTML. El archivo `.html` es solo texto plano; el DOM es el modelo interactivo que JavaScript puede leer, cambiar, ocultar o ampliar en tiempo real.\n\nCada etiqueta HTML (`<header>`, `<main>`, `<ul>`, `<li>`, `<button>`) se convierte en un objeto manipulable conectado con su padre, sus hijos y sus hermanos, partiendo siempre desde la raíz global `document`.\n\n• **¿Por qué existe la diferencia entre `Node` y `Element`?** En el árbol DOM, hasta los saltos de línea y espacios del código HTML se guardan como nodos de texto (`TextNode`). Por eso, cuando recorras elementos desde JavaScript, usa siempre propiedades que incluyan la palabra **Element** (`children`, `firstElementChild`, `nextElementSibling`, `parentElement`): así solo tocas etiquetas HTML reales.\n• **`NodeList` estática vs. `HTMLCollection` viva:** `querySelectorAll()` devuelve una **`NodeList` estática** (una foto del instante de la consulta que además permite usar `.forEach()`). En cambio, métodos antiguos como `getElementsByClassName()` devuelven una **`HTMLCollection` viva** que cambia automáticamente mientras modificas el DOM y puede causar comportamientos inesperados dentro de bucles. Consulta la guía oficial en [MDN Introducción al DOM](https://developer.mozilla.org/es/docs/Web/API/Document_Object_Model/Introduction "Documentación oficial de MDN sobre el Document Object Model (DOM) actualizado.").',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-diag1',
    type: 'diagram',
    diagramKind: 'dom_tree',
    title: 'Mapa Visual del Árbol DOM y Propiedades de Navegación (Traversal)',
    content:
      'Observa cómo cada etiqueta cuelga de document. Con parentElement y closest() subes hacia contenedores padres; con children bajas a hijos; y con nextElementSibling avanzas al elemento hermano siguiente.',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-q1',
    type: 'quote',
    title: 'Uso en Proyectos Avanzados (2026): Virtual DOM vs. Fine-Grained DOM en Frameworks Modernos',
    quoteAuthor: 'Industria Frontend 2026 · React, Vue, Svelte 5 y SolidJS',
    content:
      'Aunque en el mercado se utilicen frameworks como React, Vue, Angular, Svelte 5 o SolidJS, ninguno sustituye al DOM del navegador. React compara cambios en memoria y al final invoca las mismas APIs nativas (`createElement`, `textContent`, `setAttribute`). Frameworks modernos compilados como Svelte 5 y SolidJS eliminan el Virtual DOM y generan instrucciones directas de Vanilla JS sobre nodos específicos.',
    relevanceComment:
      'Dominar el DOM nativo te permite depurar fugas de rendimiento en cualquier framework, integrar librerías de mapas o gráficos (Chart.js, Leaflet, D3) con refs y crear micro-widgets livianos sin dependencias.',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-3',
    type: 'heading',
    title: '2. Selectores Modernos (incluyendo :has()), Consultas Acotadas y Traversal',
    content: '2. Selectores Modernos (incluyendo :has()), Consultas Acotadas y Traversal',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-4',
    type: 'text',
    content:
      '<p style="margin:0 0 1.15rem;line-height:1.85;text-align:justify;">En lugar de escribir selectores largos y frágiles como <code>div > div > ul > li:nth-child(3)</code>, en desarrollo moderno (2026) se usan IDs únicos, atributos semánticos <code>data-*</code>, consultas acotadas dentro de un contenedor (<code>seccion.querySelector(...)</code>) y selectores CSS modernos como <strong><code>:has()</code></strong> —soportado de forma estándar en todos los navegadores— que permite seleccionar un padre según sus hijos (por ejemplo: <code>article:has(input:checked)</code>).</p><table style="width:100%;border-collapse:collapse;margin:1rem 0;font-size:0.9rem;border:1px solid #cbd5e1;"><thead><tr><th style="background:#f1f5f9;padding:8px 12px;border:1px solid #cbd5e1;text-align:left;">API DOM</th><th style="background:#f1f5f9;padding:8px 12px;border:1px solid #cbd5e1;text-align:left;">Qué retorna</th><th style="background:#f1f5f9;padding:8px 12px;border:1px solid #cbd5e1;text-align:left;">Cuándo usarla</th></tr></thead><tbody><tr><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>document.getElementById(id)</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>Element | null</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;">Acceso instantáneo O(1) a un contenedor único como <code>#app</code> o <code>#modal</code>.</td></tr><tr><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;"><code>root.querySelector(sel)</code></td><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;"><code>Element | null</code></td><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;">Busca el primer elemento coincidente dentro de <code>root</code> (admite <code>:has()</code>, <code>[data-*]</code>, etc.).</td></tr><tr><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>root.querySelectorAll(sel)</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>NodeList</code> estática</td><td style="padding:8px 12px;border:1px solid #e2e8f0;">Selecciona varios elementos; conviértela con <code>[...nodos]</code> para usar <code>.map()</code> y <code>.filter()</code>.</td></tr><tr><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;"><code>el.closest(sel)</code></td><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;"><code>Element | null</code></td><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;">Sube por los padres hasta encontrar la tarjeta, fila o formulario contenedor.</td></tr><tr><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>el.matches(sel)</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>boolean</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;">Comprueba al instante si un elemento cumple un selector CSS.</td></tr></tbody></table>',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-err1',
    type: 'callout',
    calloutTone: 'warning',
    title: 'Errores Comunes que Debes Evitar al Seleccionar Nodos',
    content:
      '• No validar null: Si querySelector() no encuentra el elemento, devuelve null y acceder a .textContent lanza TypeError. Usa siempre guard clauses (if (!el) return;) o encadenamiento opcional (el?.textContent).\n• Acoplar JS a clases de estilo: Evita buscar botones por .bg-blue-600; si el diseño cambia a verde, tu script falla. Usa atributos semánticos como [data-accion="guardar"].\n• Confundir childNodes con children: childNodes cuenta los saltos de línea del HTML como nodos; usa children para recorrer solo etiquetas.',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-q2',
    type: 'quote',
    title: 'Caso en el Mercado: Testing Automatizado E2E (Playwright / Cypress) y Design Systems',
    quoteAuthor: 'Arquitectura QA y Design Systems · Producción 2026',
    content:
      'En productos en producción, las clases CSS utilitarias (como Tailwind) cambian constantemente en rediseños. Por eso los equipos separan los estilos visuales de los ganchos de comportamiento usando atributos dedicados (`data-action="checkout"`, `data-sku`, `data-testid="btn-pagar"`) junto con `.closest()`, asegurando que ni el código JavaScript ni las pruebas E2E en Playwright se rompan al cambiar el diseño.',
    relevanceComment:
      'Separar clases visuales de atributos data-* es una de las prácticas más valoradas en revisiones de código (Code Reviews) profesionales.',
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'blk-js401-code1',
    type: 'code',
    codeLanguage: 'javascript',
    title: 'ejemplo_01_selectores_modernos_y_traversal.js',
    content: `// 1. Consulta acotada (Scoped Query) dentro de un módulo específico
const catalogo = document.getElementById('catalogo-productos');

// 2. Selección por atributo semántico (resiliente a cambios de CSS)
const disponibles = [
  ...catalogo.querySelectorAll('article[data-disponible="true"]'),
];

// 3. Selector moderno CSS :has() (estándar Baseline en navegadores 2026)
// Selecciona tarjetas padre que contengan una etiqueta .badge-oferta activa
const enOferta = catalogo.querySelectorAll('article:has(.badge-oferta)');

// 4. Navegación segura hacia el ancestro contenedor con closest()
const boton = catalogo.querySelector('button[data-accion="comprar"]');
const tarjetaPadre = boton?.closest('article[data-sku]');
console.log('Disponibles:', disponibles.length, '| Ofertas:', enOferta.length);
console.log('SKU seleccionado:', tarjetaPadre?.dataset.sku);`,
    relevanceComment:
      'Combinar consultas acotadas, atributos data-*, :has() y closest() hace tu código simple, corto y muy difícil de romper.',
    sourceNodeId: 'node-js-401',
  },
  ...EXERCISES_JS_401,
];

export const BLOCKS_JS_402: LessonBlock[] = [
  {
    id: 'blk-js402-1',
    type: 'heading',
    title: '1. Crear, Modificar y Eliminar Nodos de Forma Clara y Moderna',
    content: '1. Crear, Modificar y Eliminar Nodos de Forma Clara y Moderna',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-2',
    type: 'text',
    content:
      'Para que una interfaz cobre vida, JavaScript necesita crear etiquetas nuevas, cambiar clases visuales y quitar nodos obsoletos sin código rebuscado. Estas son las 4 herramientas esenciales que usarás a diario:\n\n• **Crear e insertar nodos:** Crea una etiqueta en memoria con `document.createElement("li")` y móntala con `padre.append(nodo1, nodo2)` (al final), `padre.prepend(nodo)` (al inicio) o `padre.replaceChildren(...nuevos)` (limpia y reemplaza en una sola línea). Para borrar un elemento, llama directamente a `nodo.remove()`.\n• **Controlar clases con `classList`:** Usa `.add()`, `.remove()`, `.replace(vieja, nueva)` y el truco más limpio de todos: `el.classList.toggle("activo", condicionBooleana)`, que agrega la clase si la condición es `true` y la quita si es `false`.\n• **Metadatos con `dataset`:** Cualquier atributo `data-producto-id="405"` se lee y escribe automáticamente en camelCase como `el.dataset.productoId`.\n• **APIs nativas del DOM en 2026 que reemplazan librerías externas:** Hoy el propio navegador incluye **`<template>`** (plantillas HTML inertes listas para clonar con `tpl.content.cloneNode(true)`), **`<dialog>`** (`dialog.showModal()` / `dialog.close()` para modales accesibles con tecla `Esc` y fondo oscuro nativo) y la **Popover API** (`popover` + `togglePopover()` para menús y tooltips en el *Top Layer* sin peleas de `z-index`).',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-lab1',
    type: 'interactive',
    interactiveKind: 'dom_lab',
    title: 'Laboratorio Interactivo DOM: createElement, appendChild, prepend, classList y remove()',
    content:
      'Agrega tarjetas al final o al inicio, haz clic sobre cualquier <li> para alternar classList.toggle("destacado") y elimínalas con .remove() mientras ves en consola el comando exacto de Vanilla JS.',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-3',
    type: 'heading',
    title: '2. Seguridad en el DOM (2026): textContent vs. innerHTML y Prevención de XSS',
    content: '2. Seguridad en el DOM (2026): textContent vs. innerHTML y Prevención de XSS',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-4',
    type: 'text',
    content:
      '<p style="margin:0 0 1.15rem;line-height:1.85;text-align:justify;">Un ataque <strong>XSS (Cross-Site Scripting)</strong> ocurre cuando inyectas texto escrito por un usuario (como un comentario, nombre o búsqueda) directamente en <code>elemento.innerHTML</code>. Si alguien escribe <code>&lt;img src="x" onerror="alert(\'hack\')"&gt;</code>, el navegador interpreta esa cadena como HTML real y ejecuta el código malicioso dentro de la sesión del visitante.</p><table style="width:100%;border-collapse:collapse;margin:1rem 0;font-size:0.9rem;border:1px solid #cbd5e1;"><thead><tr><th style="background:#f1f5f9;padding:8px 12px;border:1px solid #cbd5e1;text-align:left;">Método / Propiedad</th><th style="background:#f1f5f9;padding:8px 12px;border:1px solid #cbd5e1;text-align:left;">¿Interpreta HTML?</th><th style="background:#f1f5f9;padding:8px 12px;border:1px solid #cbd5e1;text-align:left;">Nivel de Seguridad</th></tr></thead><tbody><tr><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>el.textContent = dato</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;">No (escapa todo como texto plano)</td><td style="padding:8px 12px;border:1px solid #e2e8f0;"><strong>Seguro por defecto</strong> (úsalo siempre para datos de usuarios y APIs).</td></tr><tr><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;"><code>createElement()</code> + <code>append()</code></td><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;">Construye nodos por código</td><td style="background:#f8fafc;padding:8px 12px;border:1px solid #e2e8f0;"><strong>Seguro y rápido</strong> para tarjetas, tablas y componentes dinámicos.</td></tr><tr><td style="padding:8px 12px;border:1px solid #e2e8f0;"><code>el.innerHTML = dato</code></td><td style="padding:8px 12px;border:1px solid #e2e8f0;">Sí (invoca el parser HTML)</td><td style="padding:8px 12px;border:1px solid #e2e8f0;"><strong>Riesgo XSS</strong> si incluye datos externos sin sanitizar (requiere DOMPurify o Trusted Types / Sanitizer API).</td></tr></tbody></table>',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-err2',
    type: 'callout',
    calloutTone: 'warning',
    title: 'Errores Comunes al Mutar el DOM',
    content:
      '• Sobrescribir clases con className = "activo": Eso borra todas las demás clases que tenía el elemento (como "btn btn-lg"). Usa siempre classList.add("activo").\n• Confundir getAttribute("value") con input.value: getAttribute("value") siempre lee el valor inicial escrito en el HTML, nunca lo que el usuario tecleó en vivo. Para leer lo escrito usa input.value.\n• Mezclar datos de usuario con innerHTML: Aunque parezca más corto, abre una brecha XSS inmediata.',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-q1',
    type: 'quote',
    title: 'Aplicación en la Industria (2026): Prevención de XSS en Portales Bancarios, Fintech y SaaS (OWASP)',
    quoteAuthor: 'Seguridad Web 2026 · OWASP Top 10, Trusted Types y Sanitizer API',
    content:
      'En bancos digitales, pasarelas de pago y aplicaciones corporativas (Google Workspace, GitHub), las cabeceras de seguridad Content-Security-Policy (CSP) con **Trusted Types** bloquean directamente en el navegador cualquier asignación sin sanitizar a `innerHTML` o `outerHTML`. Crear nodos con `createElement` + `textContent` (o usar el nuevo estándar Sanitizer API / DOMPurify cuando se requiere HTML rico) es el estándar obligatorio en producción.',
    relevanceComment:
      'Escribir manipulaciones DOM seguras desde el inicio evita fallar auditorías de seguridad y protege las sesiones reales de tus usuarios.',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-q2',
    type: 'quote',
    title: 'Uso en Proyectos Avanzados (2026): Web Components, Declarative Shadow DOM y <dialog> Nativo',
    quoteAuthor: 'Arquitectura Web · YouTube, GitHub y Design Systems Modernos',
    content:
      'Plataformas masivas como YouTube y GitHub encapsulan sus componentes reutilizables mediante **Web Components** y **Shadow DOM** (aislando sus estilos CSS para que nunca choquen con el resto de la página), y cada vez más sistemas de diseño en 2026 migran sus modales y menús flotantes a **`<dialog>`** y la **Popover API** nativa para reducir el tamaño del bundle JavaScript y mejorar la accesibilidad por teclado.',
    relevanceComment:
      'Comprender createElement, dataset, classList y <template> te abre directamente la puerta a construir Web Components nativos reutilizables en cualquier framework.',
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'blk-js402-code1',
    type: 'code',
    codeLanguage: 'javascript',
    title: 'ejemplo_02_creacion_segura_y_dialog_nativo.js',
    content: `// 1. Construcción segura contra XSS con createElement + textContent
function renderComentarioSeguro(autor, textoUsuario) {
  const card = document.createElement('article');
  card.classList.add('comentario-card');
  card.dataset.verificado = 'true';

  const cabecera = document.createElement('strong');
  cabecera.textContent = autor;

  // textContent neutraliza cualquier etiqueta <script> o <img onerror=...>
  const cuerpo = document.createElement('p');
  cuerpo.textContent = textoUsuario;

  card.append(cabecera, cuerpo);
  return card;
}

// 2. Patrón moderno 2026: control de un <dialog> nativo sin librerías externas
function abrirModalConfirmacion(dialogEl, mensaje) {
  dialogEl.querySelector('[data-mensaje]').textContent = mensaje;
  // showModal() abre en el Top Layer, bloquea el fondo y cierra con tecla Escape
  if (typeof dialogEl.showModal === 'function') {
    dialogEl.showModal();
  }
}`,
    relevanceComment:
      'Código claro, corto, libre de dependencias externas y seguro por diseño contra inyección XSS.',
    sourceNodeId: 'node-js-402',
  },
  ...EXERCISES_JS_402,
];

export const BLOCKS_JS_403: LessonBlock[] = [
  {
    id: 'blk-js403-1',
    type: 'heading',
    title: '1. Cómo Viajan los Eventos en el DOM: Capturing, Target y Bubbling',
    content: '1. Cómo Viajan los Eventos en el DOM: Capturing, Target y Bubbling',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-2',
    type: 'text',
    content:
      'Cuando un usuario hace clic en un botón dentro de una tarjeta, ese evento no se queda quieto en el botón: recorre el árbol DOM en **tres etapas claras**:\n\n1. **Capturing (Bajada):** Baja desde `window → document → padres` hasta el elemento tocado (solo lo escuchan listeners con `{ capture: true }`).\n2. **Target (Impacto):** Llega al elemento exacto donde ocurrió la interacción (`e.target`).\n3. **Bubbling (Burbujeo hacia arriba):** Sube de regreso por cada contenedor padre (`button → li → ul → body → document`). Es el modo por defecto de `addEventListener`.\n\n• **`e.target` vs. `e.currentTarget` (la distinción clave):** `e.target` es el nodo exacto donde el usuario hizo clic (incluso un pequeño `<span>` dentro de un `<button>`). `e.currentTarget` es siempre el contenedor donde tú escribiste `addEventListener`.\n• **`e.preventDefault()` vs. `e.stopPropagation()`:** `preventDefault()` frena la acción automática del navegador (por ejemplo, que un `<form>` recargue la página al hacer `submit`), pero el evento sigue subiendo. `stopPropagation()` corta el viaje hacia los padres, pero no cancela el comportamiento nativo del formulario o enlace.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-diag1',
    type: 'diagram',
    diagramKind: 'dom_events_flow',
    title: 'Diagrama de Propagación W3C y Punto Óptimo de Delegación',
    content:
      'Visualiza cómo baja el evento en Capturing, impacta el Target y sube en Bubbling. Escuchar en el padre <ul> durante el Bubbling permite controlar todos los botones internos con un único listener.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-3',
    type: 'heading',
    title: '2. Delegación de Eventos, Limpieza con AbortController (2026) y CustomEvent',
    content: '2. Delegación de Eventos, Limpieza con AbortController (2026) y CustomEvent',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-4',
    type: 'text',
    content:
      'Imagina una lista con 300 pedidos y 3 botones en cada fila. Poner un `addEventListener` en cada botón crearía **900 listeners en memoria** y además fallaría con cualquier fila nueva que llegue después desde una API.\n\nLa solución limpia y profesional es la **Delegación de Eventos**: colocas **1 solo listener** en el padre estable (`<ul>` o `<tbody>`) y dentro detectas el botón pulsado con `const btn = e.target.closest("button[data-accion]")`. Si existe, lees `btn.dataset` y ejecutas la acción.\n\n• **Limpieza moderna en 2026 con `AbortController`:** En lugar de guardar decenas de referencias de funciones para llamar a `removeEventListener` una por una, hoy creas `const controller = new AbortController()` y pasas `{ signal: controller.signal }` a tus listeners. Cuando desmontas la vista o modal, llamas una sola vez a `controller.abort()` y el navegador libera todos esos listeners al instante.\n• **Comunicación desacoplada con `CustomEvent`:** Un componente puede emitir `elemento.dispatchEvent(new CustomEvent("carrito:agregar", { bubbles: true, detail: { sku: "A1" } }))` para avisar a otros módulos sin acoplarlos directamente.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-lab1',
    type: 'interactive',
    interactiveKind: 'dom_events_lab',
    title: 'Simulador Interactivo de Eventos: Bubbling, stopPropagation() y Delegación en <ul>',
    content:
      'Prueba encender y apagar e.stopPropagation() y la delegación en <ul>; luego haz clic en los botones para ver la traza exacta de propagación.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-err3',
    type: 'callout',
    calloutTone: 'warning',
    title: 'Errores Comunes al Trabajar con Eventos',
    content:
      '• Poner paréntesis al registrar el callback: escribir btn.addEventListener("click", guardar()) ejecuta guardar de inmediato al cargar la página en vez de esperar al clic. Lo correcto es pasar la referencia sin paréntesis: btn.addEventListener("click", guardar).\n• Comparar e.target.tagName === "BUTTON" sin closest(): si el botón contiene un ícono <svg> o <span>, e.target será el ícono y tu condición fallará. Usa siempre e.target.closest("button").\n• Abusar de stopPropagation(): cortar el burbujeo innecesariamente puede romper menús desplegables o analítica global que escuchan clics en document.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-q1',
    type: 'quote',
    title: 'Caso en el Mercado: Delegación de Eventos en E-Commerce, Tableros Kanban y React',
    quoteAuthor: 'Industria Web · Amazon, Jira, Mercado Libre y React Internals',
    content:
      'Incluso React aplica Delegación de Eventos por debajo: cuando defines `onClick` en cientos de botones de una tabla o catálogo, React no registra cientos de listeners separados en el DOM, sino que delega la escucha en el nodo raíz de la aplicación (`#root`) para mantener bajo el consumo de memoria y acelerar la creación de listas dinámicas.',
    relevanceComment:
      'Aplicar delegación de eventos con `e.target.closest()` te da el mismo rendimiento O(1) en memoria directamente en Vanilla JavaScript.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-q2',
    type: 'quote',
    title: 'Uso en Proyectos Avanzados (2026): AbortController y CustomEvent en SPAs y Micro-Frontends',
    quoteAuthor: 'Arquitectura SPA 2026 · Micro-Frontends y Producción',
    content:
      'En Single Page Applications (SPAs) donde el usuario abre y cierra vistas durante horas sin recargar la pestaña, olvidar limpiar listeners causa fugas de memoria (*memory leaks*) y peticiones duplicadas. El estándar moderno 2026 utiliza `AbortController` (`{ signal }`) para cancelar en bloque todos los listeners y `fetch()` activos al salir de una vista, junto con `CustomEvent` para comunicar micro-frontends independientes.',
    relevanceComment:
      'Dominar `{ once: true }`, `{ passive: true }` (scroll suave en móviles), `{ signal }` y `CustomEvent` prepara tu código para entornos reales de alta exigencia.',
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'blk-js403-code1',
    type: 'code',
    codeLanguage: 'javascript',
    title: 'ejemplo_03_delegacion_abortcontroller_y_customevent.js',
    content: `// Patrón moderno 2026: Delegación + limpieza con AbortController + CustomEvent
const lista = document.getElementById('lista-productos');
const controller = new AbortController();

lista.addEventListener(
  'click',
  (e) => {
    // closest() captura el clic incluso si se pulsó un ícono interno del botón
    const boton = e.target.closest('button[data-accion="agregar"]');
    if (!boton) return;

    const sku = boton.closest('li[data-sku]')?.dataset.sku;
    lista.dispatchEvent(
      new CustomEvent('carrito:item-agregado', {
        bubbles: true,
        detail: { sku, fecha: Date.now() },
      })
    );
  },
  { signal: controller.signal }
);

// Al desmontar la vista, 1 sola línea limpia todos los listeners asociados:
// controller.abort();`,
    relevanceComment:
      'Un código compacto que evita memory leaks, soporta ítems creados a futuro y comunica módulos de forma limpia.',
    sourceNodeId: 'node-js-403',
  },
  ...EXERCISES_JS_403,
];

export const BLOCKS_JS_404: LessonBlock[] = [
  {
    id: 'blk-js404-1',
    type: 'heading',
    title: '1. Por Qué a Veces se "Traba" una Web: Reflow, Repaint y DocumentFragment',
    content: '1. Por Qué a Veces se "Traba" una Web: Reflow, Repaint y DocumentFragment',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-2',
    type: 'text',
    content:
      'JavaScript es rapidísimo calculando datos, pero **tocar el DOM es la operación más pesada en el navegador**. Cada vez que cambias la estructura o el tamaño de un elemento, el navegador tiene que recalcular estilos, medir de nuevo posiciones (**Reflow / Layout**), volver a dibujar píxeles (**Repaint**) y componer las capas en pantalla (**Composite**).\n\nPara que una app se sienta fluida a **60 fotogramas por segundo (FPS)**, todo el trabajo de cada actualización debe tardar menos de **16.6 milisegundos**:\n\n• **Inserta en lote con `DocumentFragment`:** Si necesitas añadir 200 filas `<li>`, no hagas `ul.appendChild(li)` 200 veces dentro del `for`. Agrégalas primero a `const frag = document.createDocumentFragment()` (en memoria) y haz un único `ul.appendChild(frag)` o `ul.replaceChildren(frag)` al terminar: pasas de 200 recalculos a **1 solo Reflow**.\n• **Anima solo propiedades ligeras o usa View Transitions (2026):** Animar `top` o `width` obliga a recalcular el Layout en cada frame; animar `transform` y `opacity` corre directamente en la GPU. Además, en 2026 la **View Transitions API** (`document.startViewTransition(() => actualizarDom())`) permite animar suavemente cambios del DOM de forma nativa con muy pocas líneas.',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-q1',
    type: 'quote',
    title: 'Uso en Proyectos Avanzados (2026): Virtualización y 60 FPS en Apps de Alta Densidad',
    quoteAuthor: 'Industria SaaS 2026 · Figma, Notion, Slack y Google Sheets',
    content:
      'Aplicaciones con miles de filas o mensajes (como Slack, Notion, Jira o plataformas financieras) jamás montan 10.000 nodos `<tr>` simultáneamente en el DOM. Utilizan **virtualización (*windowing*)** para renderizar solo las ~25 filas visibles en el viewport, agrupan cambios en `requestAnimationFrame` y reutilizan nodos por clave única (`data-id`) para conservar el scroll, el foco y la fluidez a 60 FPS.',
    relevanceComment:
      'Comprender DocumentFragment, la reutilización de nodos por clave y la virtualización explica exactamente cómo escalan las aplicaciones web más exigentes del mercado.',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-3',
    type: 'heading',
    title: '2. Flujo Estado → Vista y Observadores Modernos (IntersectionObserver, ResizeObserver)',
    content: '2. Flujo Estado → Vista y Observadores Modernos (IntersectionObserver, ResizeObserver)',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-4',
    type: 'text',
    content:
      'A medida que una aplicación Vanilla JS crece, nunca guardes tus datos reales únicamente dentro del HTML (por ejemplo, leyendo precios desde un `<span>` para sumarlos). Aplica el patrón **Estado → Vista**:\n\n1. **Estado en JS (`state`):** Tus datos viven en arreglos y objetos limpios en JavaScript.\n2. **Eventos actualizan el estado:** Un clic o búsqueda modifica `state` (no el HTML a ciegas).\n3. **Función `render()` sincroniza el DOM:** Proyecta `state` hacia el árbol DOM mediante `DocumentFragment` o actualizando solo el nodo cambiado.\n\n• **Observadores Asíncronos Modernos:** En lugar de saturar el hilo principal con eventos `scroll` o `resize`, utiliza **`IntersectionObserver`** (detecta cuándo una tarjeta o imagen entra en pantalla para *lazy loading* y scroll infinito), **`ResizeObserver`** (detecta cambios de tamaño de un contenedor) y **`MutationObserver`** (vigila cambios en un subárbol DOM).',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-err4',
    type: 'callout',
    calloutTone: 'warning',
    title: 'Errores Comunes de Rendimiento en el DOM',
    content:
      '• Layout Thrashing en bucles: leer el.offsetHeight y enseguida escribir el.style.height dentro del mismo for obliga al navegador a recalcular toda la página en cada iteración. Separa primero todas las lecturas y después todas las escrituras.\n• Destruir y reconstruir toda la pantalla en cada tecla: cuando solo cambió el precio de un ítem, actualiza únicamente ese nodo ([data-id="..."]) o reutiliza nodos existentes mediante un Map.\n• Escuchar window.onscroll para cargar imágenes: consume batería y bloquea el scroll en móviles; usa IntersectionObserver o el atributo HTML loading="lazy".',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-q2',
    type: 'quote',
    title: 'Caso en el Mercado (2026): IntersectionObserver y Optimización de Core Web Vitals (INP / LCP)',
    quoteAuthor: 'Performance Web 2026 · YouTube, Netflix, Shopify y Google Search',
    content:
      'En 2026, **INP (Interaction to Next Paint)** —la métrica oficial de Google Core Web Vitals que reemplazó a FID— mide qué tan rápido responde visualmente el DOM cuando un usuario hace clic o escribe. Mantener el árbol DOM liviano, evitar *Layout Thrashing*, aplicar *debounce* en búsquedas y usar `IntersectionObserver` mejora directamente el posicionamiento SEO y la conversión en comercio electrónico móvil.',
    relevanceComment:
      'Optimizar el DOM ya no es opcional: impacta directamente métricas reales de negocio, SEO y experiencia en celulares de gama media.',
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'blk-js404-code1',
    type: 'code',
    codeLanguage: 'javascript',
    title: 'ejemplo_04_estado_documentfragment_y_view_transition.js',
    content: `// Patrón Estado -> DocumentFragment + View Transitions API (2026)
const estado = {
  filtro: '',
  tareas: [
    { id: 't1', texto: 'Implementar IntersectionObserver', hecha: true },
    { id: 't2', texto: 'Agrupar nodos con DocumentFragment', hecha: false },
  ],
};

function renderTareas(contenedor) {
  const frag = document.createDocumentFragment();
  const visibles = estado.tareas.filter((t) =>
    t.texto.toLowerCase().includes(estado.filtro.toLowerCase())
  );

  for (const tarea of visibles) {
    const li = document.createElement('li');
    li.dataset.id = tarea.id;
    li.classList.toggle('completada', tarea.hecha);
    li.textContent = tarea.texto;
    frag.appendChild(li);
  }

  // Si el navegador soporta View Transitions API, anima el cambio de forma nativa
  const aplicarCambio = () => contenedor.replaceChildren(frag);
  if (typeof document.startViewTransition === 'function') {
    document.startViewTransition(aplicarCambio);
  } else {
    aplicarCambio();
  }
}`,
    relevanceComment:
      'Combina arquitectura unidireccional Estado → Vista, 1 solo commit DOM y progresive enhancement con View Transitions API.',
    sourceNodeId: 'node-js-404',
  },
  ...EXERCISES_JS_404,
];

// ============================================================================
// REGIÓN, NODOS Y ARISTAS DE GRAFO PARA OVA 4 (LIENZO EN GRAFO + KARPATHY BRAIN)
// ============================================================================

export const REGIONS_OVA_4: GraphRegion[] = [
  {
    id: 'reg-js-4',
    ownerId: 'usr-inst-1',
    title: 'OVA 4 · Manipulación del DOM en JavaScript (Estándar 2026)',
    subtitle:
      'Árbol DOM, Selectores (:has, closest), Mutación Segura XSS, Eventos/Delegación y Rendimiento (40 Ejercicios)',
    x: 40,
    y: 1210,
    width: 1460,
    height: 360,
    tone: 'indigo',
    linkedOvaId: 'ova-js-4',
  },
];

export const NODES_OVA_4: GraphNode[] = [
  {
    id: 'node-js-401',
    ownerId: 'usr-inst-1',
    title: 'DOM 1: Árbol de Nodos, Selectores (:has) y Traversal',
    type: 'markdown',
    researchStatus: 'in_ova',
    x: 80,
    y: 1320,
    regionId: 'reg-js-4',
    linkedOvaId: 'ova-js-4',
    linkedLessonId: 'les-js-401',
    tags: ['DOM', 'Selectores', 'Traversal', 'OVA 4'],
    updatedAt: '2026-12-01',
    content:
      'Arquitectura del DOM explicada de forma simple, Node vs Element, selectores modernos (:has, closest, matches), errores comunes y 10 ejercicios ejecutables.',
    blocks: BLOCKS_JS_401,
  },
  {
    id: 'node-js-402',
    ownerId: 'usr-inst-1',
    title: 'DOM 2: Mutación, classList, <dialog>/Popover y Seguridad XSS',
    type: 'code',
    codeLanguage: 'javascript',
    researchStatus: 'in_ova',
    x: 430,
    y: 1320,
    regionId: 'reg-js-4',
    linkedOvaId: 'ova-js-4',
    linkedLessonId: 'les-js-402',
    tags: ['DOM', 'XSS', 'classList', 'dataset'],
    updatedAt: '2026-12-01',
    content:
      'Creación programática con createElement, APIs nativas 2026 (<dialog>, Popover, <template>), laboratorio DOM vivo, prevención XSS y 10 ejercicios ejecutables.',
    blocks: BLOCKS_JS_402,
  },
  {
    id: 'node-js-403',
    ownerId: 'usr-inst-1',
    title: 'DOM 3: Eventos, Delegación, AbortController y CustomEvent',
    type: 'code',
    codeLanguage: 'javascript',
    researchStatus: 'in_ova',
    x: 780,
    y: 1320,
    regionId: 'reg-js-4',
    linkedOvaId: 'ova-js-4',
    linkedLessonId: 'les-js-403',
    tags: ['DOM', 'Eventos', 'Delegación', 'AbortController'],
    updatedAt: '2026-12-01',
    content:
      'Fases W3C (Capturing/Target/Bubbling), simulador interactivo, delegación O(1), AbortController { signal }, CustomEvent y 10 ejercicios ejecutables.',
    blocks: BLOCKS_JS_403,
  },
  {
    id: 'node-js-404',
    ownerId: 'usr-inst-1',
    title: 'DOM 4: Rendimiento (INP), DocumentFragment y View Transitions',
    type: 'code',
    codeLanguage: 'javascript',
    researchStatus: 'in_ova',
    x: 1130,
    y: 1320,
    regionId: 'reg-js-4',
    linkedOvaId: 'ova-js-4',
    linkedLessonId: 'les-js-404',
    tags: ['DOM', 'Performance', 'DocumentFragment', 'INP'],
    updatedAt: '2026-12-01',
    content:
      'Reflow/Repaint, DocumentFragment, View Transitions API, virtualización, patrón Estado → Vista, IntersectionObserver y 10 ejercicios ejecutables.',
    blocks: BLOCKS_JS_404,
  },
];

export const EDGES_OVA_4: GraphEdge[] = [
  {
    id: 'edge-js-9',
    sourceId: 'node-js-303',
    targetId: 'node-js-401',
    label: 'proyecta datos hacia',
  },
  {
    id: 'edge-js-10',
    sourceId: 'node-js-401',
    targetId: 'node-js-402',
    label: 'muta nodos de forma segura en',
  },
  {
    id: 'edge-js-11',
    sourceId: 'node-js-402',
    targetId: 'node-js-403',
    label: 'hace interactivos los nodos con',
  },
  {
    id: 'edge-js-12',
    sourceId: 'node-js-403',
    targetId: 'node-js-404',
    label: 'escala rendimiento y estado en',
  },
];

// ============================================================================
// DOCUMENTO COMPLETO DE LA OVA 4 (ACTUALIZADA A 2026 · 16 QUICES PRÁCTICOS)
// ============================================================================

export const OVA_JS_4: OVA = {
  id: 'ova-js-4',
  ownerId: 'usr-inst-1',
  authorName: 'Ing. Carlos Andrés Mendoza',
  code: 'OVA-JS-220501096-04',
  title:
    'JavaScript IV: Manipulación del DOM, Eventos, Rendimiento y Seguridad Web (2026)',
  programName: 'Tecnólogo en Análisis y Desarrollo de Software (ADSO)',
  competence:
    '220501096 · Desarrollar la solución de software de acuerdo con el diseño y metodologías de desarrollo',
  learningOutcome:
    'RAP 04 · Construir interfaces web dinámicas, seguras y eficientes mediante la manipulación nativa del DOM, delegación de eventos y optimización de renderizado en Vanilla JavaScript',
  status: 'published',
  description:
    'Guía práctica, clara y actualizada al estándar web 2026 sobre Manipulación del DOM en Vanilla JavaScript (ES6+): árbol de nodos, selectores modernos (:has, closest), APIs nativas (<dialog>, Popover, <template>), prevención de XSS, propagación y delegación de eventos, AbortController, CustomEvent, DocumentFragment, View Transitions y Core Web Vitals (INP). Incluye 2 diagramas SVG, 2 laboratorios interactivos, 4 guías de errores comunes, 8 casos de industria, 40 ejercicios en sandbox DOM aislado y 16 preguntas prácticas.',
  estimatedHours: 40,
  updatedAt: '2026-12-01',
  lessons: [
    {
      id: 'les-js-401',
      order: 1,
      title: 'Arquitectura del Árbol DOM, Selectores Modernos (:has) y Navegación (Traversal)',
      durationMinutes: 90,
      summary:
        'Comprende de forma simple el árbol vivo del DOM, la diferencia entre Node y Element, selectores resistentes con data-*, :has(), closest() y resuelve 10 ejercicios en el sandbox DOM.',
      linkedNodeIds: ['node-js-401'],
      contentMarkdown: '',
      blocks: BLOCKS_JS_401,
      quiz: [
        {
          id: 'q-js401-1',
          questionType: 'single_choice',
          question:
            '¿Por qué suele preferirse navegar por el DOM con .children y .nextElementSibling en lugar de .childNodes y .nextSibling?',
          options: [
            'Porque .children y .nextElementSibling solo retornan nodos Element (etiquetas HTML), ignorando nodos de texto vacíos, espacios y comentarios',
            'Porque .childNodes solo funciona dentro de etiquetas <table>',
            'Porque .nextElementSibling modifica automáticamente el CSS del elemento',
          ],
          correctIndex: 0,
          explanation:
            'Los saltos de línea e indentaciones del HTML crean nodos TextNode; usar propiedades con "Element" garantiza obtener únicamente etiquetas HTML.',
        },
        {
          id: 'q-js401-2',
          questionType: 'single_choice',
          question:
            '¿Qué ventaja ofrece boton.closest(".tarjeta-producto") frente a escribir boton.parentElement.parentElement?',
          options: [
            'Sube dinámicamente por los ancestros hasta hallar el contenedor que cumple el selector, sin romperse si cambia la profundidad del HTML',
            'Elimina los contenedores intermedios automáticamente',
            'Devuelve siempre todos los elementos del documento con esa clase',
          ],
          correctIndex: 0,
          explanation:
            'closest() busca hacia arriba en la cadena de ancestros y tolera cambios en la maquetación HTML sin requerir contar niveles exactos.',
        },
        {
          id: 'q-js401-3',
          questionType: 'single_choice',
          question:
            '¿Cuál es la diferencia principal entre el valor devuelto por document.querySelectorAll(".item") y document.getElementsByClassName("item")?',
          options: [
            'querySelectorAll devuelve una NodeList estática (no cambia si mutas el DOM después), mientras que getElementsByClassName devuelve una HTMLCollection viva',
            'querySelectorAll solo puede buscar por ID',
            'getElementsByClassName retorna directamente un Array con métodos .map() y .reduce()',
          ],
          correctIndex: 0,
          explanation:
            'La NodeList estática de querySelectorAll es una fotografía del momento de la consulta y soporta .forEach(); la HTMLCollection viva se recalcula dinámicamente al mutar el árbol.',
        },
        {
          id: 'q-js401-4',
          questionType: 'true_false',
          question:
            'Verdadero o Falso: Ejecutar seccion.querySelector(".precio") limita la búsqueda exclusivamente a los descendientes de "seccion" en lugar de recorrer todo el documento.',
          options: ['Verdadero', 'Falso'],
          correctIndex: 0,
          explanation:
            'Las consultas acotadas (scoped queries) sobre un elemento contenedor evitan colisiones con otras secciones que compartan la misma clase CSS.',
        },
      ],
    },
    {
      id: 'les-js-402',
      order: 2,
      title: 'Creación y Mutación de Nodos, APIs Nativas (<dialog>/Popover) y Seguridad XSS',
      durationMinutes: 95,
      summary:
        'Domina createElement, append/prepend/replaceChildren, classList, dataset, conoce las APIs nativas 2026 (<dialog>, Popover, <template>) y neutraliza ataques XSS en 10 ejercicios ejecutables.',
      linkedNodeIds: ['node-js-402'],
      contentMarkdown: '',
      blocks: BLOCKS_JS_402,
      quiz: [
        {
          id: 'q-js402-1',
          questionType: 'single_choice',
          question:
            'Si necesitas mostrar en pantalla un comentario escrito por un usuario externo, ¿qué propiedad debes utilizar para evitar vulnerabilidades de inyección XSS?',
          options: [
            'elemento.textContent, porque inserta la cadena como texto plano literal sin parsear etiquetas HTML ni ejecutar scripts',
            'elemento.innerHTML, porque el navegador siempre elimina los scripts maliciosos en imágenes',
            'elemento.outerHTML, porque reemplaza el nodo padre',
          ],
          correctIndex: 0,
          explanation:
            'Asignar entradas no confiables a innerHTML permite ejecutar payloads XSS (como <img src=x onerror=...>); textContent escapa automáticamente los caracteres especiales.',
        },
        {
          id: 'q-js402-2',
          questionType: 'single_choice',
          question:
            'Si en JavaScript ejecutas tarjeta.dataset.precioFinal = "89000", ¿qué atributo HTML exacto se crea en el elemento?',
          options: [
            'data-precio-final="89000"',
            'data-precioFinal="89000"',
            'precio-final="89000"',
          ],
          correctIndex: 0,
          explanation:
            'La API dataset traduce automáticamente cada letra mayúscula de camelCase en un guion seguido de minúscula (kebab-case) con el prefijo data-.',
        },
        {
          id: 'q-js402-3',
          questionType: 'single_choice',
          question:
            '¿Qué efecto tiene pasar un segundo argumento booleano en elemento.classList.toggle("activo", esValido)?',
          options: [
            'Agrega la clase "activo" si esValido es true y la elimina si esValido es false, de forma determinista',
            'Alterna la clase exactamente dos veces seguidas',
            'Lanza un TypeError porque toggle solo acepta un argumento',
          ],
          correctIndex: 0,
          explanation:
            'El segundo parámetro force de classList.toggle(clase, force) sincroniza la presencia de la clase directamente con una condición booleana sin necesitar if/else.',
        },
        {
          id: 'q-js402-4',
          questionType: 'single_choice',
          question:
            '¿Qué ventaja ofrece contenedor.replaceChildren(...nuevosNodos) al actualizar el contenido de una lista?',
          options: [
            'Elimina todos los hijos anteriores y monta los nuevos nodos en una sola operación limpia sin recurrir a innerHTML = ""',
            'Solo funciona para reemplazar atributos de texto',
            'Mantiene duplicados los nodos anteriores por seguridad',
          ],
          correctIndex: 0,
          explanation:
            'replaceChildren() reemplaza atómicamente los hijos actuales de un elemento por los nuevos nodos pasados como argumentos (o lo vacía si se llama sin argumentos).',
        },
      ],
    },
    {
      id: 'les-js-403',
      order: 3,
      title: 'Sistema de Eventos, Delegación, AbortController y CustomEvent',
      durationMinutes: 95,
      summary:
        'Comprende las 3 fases de propagación W3C, prueba el simulador interactivo, implementa delegación O(1) con closest(), limpia listeners con AbortController y desacopla módulos con CustomEvent.',
      linkedNodeIds: ['node-js-403'],
      contentMarkdown: '',
      blocks: BLOCKS_JS_403,
      quiz: [
        {
          id: 'q-js403-1',
          questionType: 'single_choice',
          question:
            'Durante el burbujeo de un evento "click" registrado en un <ul>, el usuario pulsa un <button> interno. ¿A qué nodo apunta e.target y a cuál apunta e.currentTarget?',
          options: [
            'e.target apunta al <button> (origen real del clic) y e.currentTarget apunta al <ul> (donde se registró el listener)',
            'Ambos apuntan siempre a window',
            'e.target apunta al <ul> y e.currentTarget apunta al <button>',
          ],
          correctIndex: 0,
          explanation:
            'e.target identifica el nodo más profundo que disparó el evento, mientras que e.currentTarget siempre referencia al nodo que está ejecutando el manejador.',
        },
        {
          id: 'q-js403-2',
          questionType: 'single_choice',
          question:
            '¿Por qué la Delegación de Eventos es ideal para listas o tablas cuyas filas se cargan dinámicamente con fetch()?',
          options: [
            'Porque utiliza un único listener en el contenedor padre y captura automáticamente los clics de elementos futuros gracias al burbujeo',
            'Porque impide que el usuario haga clic más de una vez',
            'Porque evita que se ejecute el código JavaScript del servidor',
          ],
          correctIndex: 0,
          explanation:
            'Al registrar el listener en un padre estable y filtrar con e.target.closest(...), ahorras memoria y no necesitas volver a registrar listeners al insertar nuevas filas.',
        },
        {
          id: 'q-js403-3',
          questionType: 'single_choice',
          question:
            '¿Cuál es la ventaja moderna de pasar { signal: controller.signal } a múltiples llamadas addEventListener?',
          options: [
            'Permite desuscribir y liberar todos esos listeners de una sola vez llamando a controller.abort(), evitando fugas de memoria',
            'Hace que los eventos se ejecuten en un servidor externo',
            'Impide que el evento haga bubbling',
          ],
          correctIndex: 0,
          explanation:
            'AbortController simplifica radicalmente la limpieza de múltiples listeners al desmontar vistas o modales en aplicaciones modernas.',
        },
        {
          id: 'q-js403-4',
          questionType: 'true_false',
          question:
            'Verdadero o Falso: Para enviar datos estructurados dentro de un CustomEvent, la información se pasa en la propiedad "detail" y se lee como e.detail en el listener.',
          options: ['Verdadero', 'Falso'],
          correctIndex: 0,
          explanation:
            'new CustomEvent("mi-evento", { bubbles: true, detail: { id: 10 } }) permite transportar datos personalizados entre componentes desacoplados.',
        },
      ],
    },
    {
      id: 'les-js-404',
      order: 4,
      title: 'Rendimiento del DOM (INP), DocumentFragment, View Transitions y Estado → Vista',
      durationMinutes: 95,
      summary:
        'Evita cuellos de botella (Layout Thrashing), agrupa inserciones con DocumentFragment, aplica el patrón Estado → Vista, conoce View Transitions y domina IntersectionObserver en 10 ejercicios.',
      linkedNodeIds: ['node-js-404'],
      contentMarkdown: '',
      blocks: BLOCKS_JS_404,
      quiz: [
        {
          id: 'q-js404-1',
          questionType: 'single_choice',
          question:
            '¿Cuál es el principal beneficio de rendimiento al construir 300 elementos <li> dentro de un DocumentFragment antes de añadirlo a un <ul>?',
          options: [
            'Los nodos se ensamblan en memoria fuera del árbol visible y se insertan al DOM real en una sola operación, generando un único Reflow',
            'Comprime automáticamente las imágenes dentro de los <li>',
            'Ejecuta el bucle en una base de datos remota',
          ],
          correctIndex: 0,
          explanation:
            'DocumentFragment actúa como un contenedor ligero en memoria que evita disparar recálculos de layout en cada iteración del bucle.',
        },
        {
          id: 'q-js404-2',
          questionType: 'single_choice',
          question:
            '¿Qué provoca el problema de rendimiento conocido como "Layout Thrashing"?',
          options: [
            'Alternar repetidamente lecturas de geometría (como offsetHeight) y escrituras de estilos dentro de un bucle, forzando múltiples Reflows síncronos',
            'Usar const en lugar de let para guardar un selector',
            'Utilizar textContent en vez de innerHTML',
          ],
          correctIndex: 0,
          explanation:
            'Cuando lees una propiedad geométrica inmediatamente después de modificar el layout, el navegador se ve obligado a recalcular todo el árbol antes de continuar la iteración.',
        },
        {
          id: 'q-js404-3',
          questionType: 'single_choice',
          question:
            '¿Qué API moderna del navegador reemplaza los costosos listeners del evento "scroll" para implementar carga diferida (lazy loading) y scroll infinito eficiente?',
          options: [
            'IntersectionObserver',
            'localStorage',
            'XMLHttpRequest',
          ],
          correctIndex: 0,
          explanation:
            'IntersectionObserver notifica de manera asíncrona cuándo un elemento cruza el viewport sin bloquear el hilo principal durante el desplazamiento.',
        },
        {
          id: 'q-js404-4',
          questionType: 'single_choice',
          question:
            'En una arquitectura Vanilla JS basada en "Estado → Vista", ¿cómo debe manejarse la actualización de un carrito de compras al agregar un producto?',
          options: [
            'Actualizar primero el arreglo/objeto de estado en JavaScript y luego invocar la función de renderizado para reflejar el nuevo estado en el DOM',
            'Leer el texto del total desde el HTML, sumarle el precio con parseFloat y olvidarse de guardar el arreglo en memoria',
            'Recargar la página completa con location.reload() después de cada clic',
          ],
          correctIndex: 0,
          explanation:
            'Mantener el estado en JavaScript como única fuente de verdad facilita filtrar, ordenar, persistir y depurar la interfaz sin desincronizaciones.',
        },
      ],
    },
  ],
};
