import { LessonBlock } from '../types/ova';

// ============================================================================
// OVA 4 · LECCIÓN 1 (les-js-401): ARQUITECTURA DEL DOM, SELECTORES Y TRAVERSAL
// 4 Ejercicios Cortos + 6 Ejercicios de Desarrollo (Todos con snippet en blanco)
// ============================================================================

export const EXERCISES_JS_401: LessonBlock[] = [
  // --- 4 EJERCICIOS PROPUESTOS CORTOS ---
  {
    id: 'ex-js401-c1',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Selección con querySelector',
    title: 'Seleccionar un Elemento por ID y Leer su textContent',
    content:
      'Crea dentro de `document.body` una estructura HTML con `<h1 id="titulo-principal">Panel de Control</h1>`, selecciónalo usando `document.querySelector("#titulo-principal")` e imprime en consola su `tagName` y su `textContent`.',
    relevanceComment:
      'querySelector acepta cualquier selector CSS válido (#id, .clase, [data-attr]) y retorna el primer elemento coincidente o null.',
    exerciseStarterCode: '',
    exerciseSolution: `// 1. Montar una estructura base en el DOM aislado del sandbox
document.body.innerHTML = '<header><h1 id="titulo-principal">Panel de Control</h1></header>';

// 2. Seleccionar el nodo mediante selector CSS de ID
const titulo = document.querySelector('#titulo-principal');

// 3. Inspeccionar propiedades del elemento encontrado
console.log('Etiqueta:', titulo.tagName);
console.log('Texto   :', titulo.textContent);`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-c2',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'querySelectorAll y Array.from',
    title: 'Recorrer Múltiples Nodos con querySelectorAll',
    content:
      'Monta en `document.body` una lista `<ul>` con tres `<li class="modulo">` (`"DOM"`, `"Eventos"`, `"Fetch"`). Selecciona todos los `.modulo` con `querySelectorAll`, conviértelos a un arreglo con `Array.from(...)` o `[...nodos]` e imprime un arreglo con sus textos.',
    relevanceComment:
      'querySelectorAll retorna una NodeList estática; convertirla a Array permite encadenar .map(), .filter() y .reduce().',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <ul id="temario">
    <li class="modulo">DOM</li>
    <li class="modulo">Eventos</li>
    <li class="modulo">Fetch</li>
  </ul>
\`;

// Convertir NodeList a Array para usar métodos funcionales de ES6+
const modulos = [...document.querySelectorAll('.modulo')];
const nombres = modulos.map((li) => li.textContent);

console.log('Cantidad:', modulos.length);
console.log('Módulos :', nombres);`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-c3',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Selectores por Atributo data-*',
    title: 'Localizar Elementos por Atributo Semántico data-estado',
    content:
      'Agrega tres `<button>` dentro de `document.body`, dos con `data-estado="activo"` y uno con `data-estado="inactivo"`. Utiliza el selector de atributo `[data-estado="activo"]` para contar e imprimir cuántos botones activos existen.',
    relevanceComment:
      'Seleccionar por atributos data-* desacopla tu lógica JavaScript de las clases visuales CSS.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <section id="acciones">
    <button data-estado="activo">Guardar</button>
    <button data-estado="inactivo">Eliminar</button>
    <button data-estado="activo">Publicar</button>
  </section>
\`;

// Selector de atributo exacto
const activos = document.querySelectorAll('button[data-estado="activo"]');
console.log('Botones activos:', activos.length);
console.log('Etiquetas:', [...activos].map((b) => b.textContent));`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-c4',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Navegación con closest()',
    title: 'Subir al Ancestro Contenedor con element.closest()',
    content:
      'Dada una tarjeta `<article class="producto" data-sku="SKU-90"><div class="pie"><button class="btn-ver">Ver</button></div></article>`, selecciona `.btn-ver` y utiliza `.closest(".producto")` para leer el `data-sku` del ancestro sin encadenar `.parentElement.parentElement`.',
    relevanceComment:
      'closest() es resiliente a cambios de maquetación HTML: seguirá funcionando incluso si envuelves el botón en más divs.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <article class="producto" data-sku="SKU-90">
    <div class="pie">
      <button class="btn-ver">Ver</button>
    </div>
  </article>
\`;

const boton = document.querySelector('.btn-ver');
// Sube en el árbol hasta encontrar el ancestro que cumple el selector
const tarjeta = boton.closest('.producto');

console.log('SKU encontrado:', tarjeta.dataset.sku);`,
    sourceNodeId: 'node-js-401',
  },

  // --- 6 EJERCICIOS DE DESARROLLO ---
  {
    id: 'ex-js401-d1',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Traversal de Hijos y Hermanos',
    title: 'Navegación Precisa con firstElementChild y nextElementSibling',
    content:
      'Crea un `<nav id="pasos">` con tres `<span class="paso">` (`"1. Datos"`, `"2. Envío"`, `"3. Pago"`). Sin usar `querySelectorAll`, comienza en `nav.firstElementChild` y recorre todos los hermanos con un ciclo `while` usando `.nextElementSibling` para recolectar sus textos en un arreglo.',
    relevanceComment:
      'Usar propiedades *Element* (firstElementChild, nextElementSibling) ignora nodos de texto vacíos y saltos de línea del HTML.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <nav id="pasos">
    <span class="paso">1. Datos</span>
    <span class="paso">2. Envío</span>
    <span class="paso">3. Pago</span>
  </nav>
\`;

const nav = document.getElementById('pasos');
const recorrido = [];

// Recorrido seguro saltando solo entre Element nodes
let actual = nav.firstElementChild;
while (actual) {
  recorrido.push(actual.textContent);
  actual = actual.nextElementSibling;
}

console.log('Pasos recorridos:', recorrido);`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-d2',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Consultas con Ámbito Local (Scoped Queries)',
    title: 'Evitar Colisiones con element.querySelector() en Múltiples Secciones',
    content:
      'Monta dos contenedores: `<section id="carrito"><span class="total">$120</span></section>` y `<section id="resumen"><span class="total">$150</span></section>`. Implementa una función `leerTotalDeSeccion(idSeccion)` que busque `.total` únicamente dentro de esa sección y retorne su texto.',
    relevanceComment:
      'Consultar sobre un contenedor específico (seccion.querySelector) en vez de todo document evita leer el nodo equivocado en páginas complejas.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <section id="carrito"><span class="total">$120</span></section>
  <section id="resumen"><span class="total">$150</span></section>
\`;

function leerTotalDeSeccion(idSeccion) {
  const contenedor = document.getElementById(idSeccion);
  if (!contenedor) return null;
  // Búsqueda acotada exclusivamente al subárbol del contenedor
  const nodoTotal = contenedor.querySelector('.total');
  return nodoTotal ? nodoTotal.textContent : null;
}

console.log('Total carrito:', leerTotalDeSeccion('carrito'));
console.log('Total resumen:', leerTotalDeSeccion('resumen'));`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-d3',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Validación de Nodos con element.matches()',
    title: 'Filtrar Hijos Directos de un Contenedor con .matches()',
    content:
      'Dentro de `<div id="toolbar">` coloca 4 elementos mezclados: `<button class="primario">Nuevo</button>`, `<a href="#">Ayuda</a>`, `<button class="secundario">Exportar</button>` y `<button class="primario" disabled="true">Guardar</button>`. Recorre `toolbar.children` y usa `.matches("button.primario")` para listar los textos de los botones primarios.',
    relevanceComment:
      'element.matches(selector) verifica si un elemento concreto cumple un selector CSS sin lanzar consultas adicionales al documento.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <div id="toolbar">
    <button class="primario">Nuevo</button>
    <a href="#">Ayuda</a>
    <button class="secundario">Exportar</button>
    <button class="primario" disabled="true">Guardar</button>
  </div>
\`;

const toolbar = document.getElementById('toolbar');
const primarios = [...toolbar.children]
  .filter((el) => el.matches('button.primario'))
  .map((el) => el.textContent);

console.log('Botones primarios:', primarios);`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-d4',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Extracción Estructurada desde una Tabla DOM',
    title: 'Extraer Datos de una Tabla HTML hacia un Arreglo de Objetos JS',
    content:
      'Construye una tabla `<table id="inventario">` con `<tbody>` y 3 filas `<tr>`, cada una con dos celdas `<td>` (nombre del producto y stock numérico). Escribe una función que recorra `tbody tr` y devuelva un arreglo de objetos `{ producto, stock }` junto con el total de unidades.',
    relevanceComment:
      'Transformar nodos DOM en estructuras de datos limpias es la base de exportadores CSV, gráficos y pruebas automatizadas.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <table id="inventario">
    <tbody>
      <tr><td>Teclado Mecánico</td><td>15</td></tr>
      <tr><td>Monitor 27"</td><td>8</td></tr>
      <tr><td>Mouse Ergonómico</td><td>22</td></tr>
    </tbody>
  </table>
\`;

const filas = [...document.querySelectorAll('#inventario tbody tr')];
const registros = filas.map((tr) => {
  const [celdaNombre, celdaStock] = tr.children;
  return {
    producto: celdaNombre.textContent,
    stock: Number(celdaStock.textContent),
  };
});

const totalUnidades = registros.reduce((acc, item) => acc + item.stock, 0);
console.log('Registros:', registros);
console.log('Total en stock:', totalUnidades);`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-d5',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Ruta de Ancestros (Breadcrumb DOM)',
    title: 'Construir la Ruta de Ancestros de un Nodo hasta document.body',
    content:
      'Dado un árbol anidado `<section id="tienda"><div class="grid"><article class="card"><span id="precio">$49</span></article></div></section>`, implementa `obtenerRutaDom(elemento)` que suba por `.parentElement` hasta `body` y retorne la cadena `"body > section#tienda > div.grid > article.card > span#precio"`.',
    relevanceComment:
      'Esta técnica la utilizan herramientas de analítica de producto (PostHog, Hotjar, FullStory) y DevTools para identificar exactamente qué elemento interactuó el usuario.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <section id="tienda">
    <div class="grid">
      <article class="card">
        <span id="precio">$49</span>
      </article>
    </div>
  </section>
\`;

function obtenerRutaDom(el) {
  const segmentos = [];
  let actual = el;
  while (actual) {
    const tag = actual.tagName.toLowerCase();
    const idPart = actual.id ? \`#\${actual.id}\` : '';
    const clsPart = !actual.id && actual.className ? \`.\${actual.className.split(' ')[0]}\` : '';
    segmentos.unshift(\`\${tag}\${idPart}\${clsPart}\`);
    if (tag === 'body') break;
    actual = actual.parentElement;
  }
  return segmentos.join(' > ');
}

const precio = document.getElementById('precio');
console.log('Ruta DOM:', obtenerRutaDom(precio));`,
    sourceNodeId: 'node-js-401',
  },
  {
    id: 'ex-js401-d6',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Auditoría de Accesibilidad en el DOM',
    title: 'Detector Automático de Imágenes sin Atributo alt',
    content:
      'Inserta en `document.body` 3 etiquetas `<img>`: una con `alt="Logo SENA"`, otra con `alt=""` y otra sin atributo `alt`. Escribe un auditor DOM que seleccione todas las imágenes y reporte cuáles incumplen la regla de accesibilidad (sin atributo `alt` o vacío).',
    relevanceComment:
      'Herramientas reales como Lighthouse y axe-core recorren el árbol DOM con selectores e inspeccionan atributos ARIA/alt para auditar accesibilidad WCAG.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <main>
    <img src="logo.png" alt="Logo SENA">
    <img src="banner.jpg" alt="">
    <img src="icono.svg">
  </main>
\`;

const imagenes = [...document.querySelectorAll('img')];
const conProblemas = imagenes
  .filter((img) => !img.hasAttribute('alt') || img.getAttribute('alt').trim() === '')
  .map((img) => img.getAttribute('src'));

console.log('Total imágenes revisadas:', imagenes.length);
console.log('Imágenes sin texto alt válido:', conProblemas);`,
    sourceNodeId: 'node-js-401',
  },
];

// ============================================================================
// OVA 4 · LECCIÓN 2 (les-js-402): CREACIÓN, MUTACIÓN, classList, dataset Y XSS
// 4 Ejercicios Cortos + 6 Ejercicios de Desarrollo
// ============================================================================

export const EXERCISES_JS_402: LessonBlock[] = [
  // --- 4 EJERCICIOS PROPUESTOS CORTOS ---
  {
    id: 'ex-js402-c1',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'createElement y appendChild',
    title: 'Crear un Nodo <p> desde Cero e Insertarlo en el DOM',
    content:
      'Utiliza `document.createElement("p")` para crear un párrafo, asígnale el texto `"Servidor conectado"` con `.textContent`, añádele el id `"estado"` e insértalo dentro de `#app`. Imprime `app.innerHTML`.',
    relevanceComment:
      'Crear nodos con createElement + textContent evita parsear HTML arbitrario y garantiza seguridad por defecto.',
    exerciseStarterCode: '',
    exerciseSolution: `const app = document.getElementById('app');

// 1. Crear el nodo en memoria (aún desconectado del documento)
const parrafo = document.createElement('p');
parrafo.id = 'estado';
parrafo.textContent = 'Servidor conectado';

// 2. Montarlo en el contenedor del árbol DOM
app.appendChild(parrafo);
console.log('HTML resultante:', app.innerHTML);`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-c2',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Manipulación de Clases con classList',
    title: 'Alternar Estados Visuales con classList.add, remove y toggle',
    content:
      'Crea un `<button>` con la clase inicial `"btn"`. Agrega `"btn-primario"`, alterna `"cargando"` con `.toggle("cargando")`, verifica con `.contains("cargando")` y finalmente reemplaza `"btn-primario"` por `"btn-exito"` con `.replace()`. Imprime `className` en cada paso.',
    relevanceComment:
      'classList evita errores al concatenar strings en className y ofrece operaciones atómicas (add, remove, toggle, replace).',
    exerciseStarterCode: '',
    exerciseSolution: `const boton = document.createElement('button');
boton.classList.add('btn', 'btn-primario');
console.log('Inicial   :', boton.className);

boton.classList.toggle('cargando');
console.log('¿Cargando?:', boton.classList.contains('cargando'), '| Clases:', boton.className);

boton.classList.replace('btn-primario', 'btn-exito');
boton.classList.remove('cargando');
console.log('Final     :', boton.className);`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-c3',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Atributos Personalizados con dataset',
    title: 'Sincronización camelCase ↔ kebab-case en element.dataset',
    content:
      'Crea un `<div>` y asigna `div.dataset.productoId = "405"` y `div.dataset.enOferta = "true"`. Imprime `div.outerHTML` para comprobar cómo el DOM los convierte automáticamente en atributos `data-producto-id` y `data-en-oferta`.',
    relevanceComment:
      'El objeto dataset convierte automáticamente camelCase en JavaScript a kebab-case en atributos HTML estándar.',
    exerciseStarterCode: '',
    exerciseSolution: `const card = document.createElement('div');
card.dataset.productoId = '405';
card.dataset.enOferta = 'true';

console.log('Atributo HTML generado:', card.outerHTML);
console.log('Lectura vía getAttribute:', card.getAttribute('data-producto-id'));`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-c4',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Seguridad XSS: textContent vs innerHTML',
    title: 'Neutralizar una Inyección XSS Usando textContent',
    content:
      'Supón que un usuario escribió el comentario malicioso `const entradaUsuario = \'<img src="x" onerror="alert(1)">Hola\';`. Crea un `<div class="comentario">`, asigna `entradaUsuario` con `.textContent` e imprime `.innerHTML` y `.textContent` para verificar que las etiquetas quedaron escapadas como texto inofensivo.',
    relevanceComment:
      'textContent jamás interpreta HTML ni ejecuta scripts; convierte < y > en entidades seguras (&lt; y &gt;).',
    exerciseStarterCode: '',
    exerciseSolution: `const entradaUsuario = '<img src="x" onerror="alert(1)">Hola';
const comentario = document.createElement('div');
comentario.className = 'comentario';

// Forma segura: trata toda la cadena como texto plano literal
comentario.textContent = entradaUsuario;

console.log('HTML escapado (seguro):', comentario.innerHTML);
console.log('Nodos hijos creados   :', comentario.children.length); // 0`,
    sourceNodeId: 'node-js-402',
  },

  // --- 6 EJERCICIOS DE DESARROLLO ---
  {
    id: 'ex-js402-d1',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Fábrica de Componentes DOM Puros',
    title: 'Función Constructora de Tarjetas de Producto sin innerHTML',
    content:
      'Escribe una función `crearTarjetaProducto({ id, nombre, precio, agotado })` que devuelva un `<article class="card">` con `data-id`, un `<h3>` con el nombre, un `<span class="precio">` y un `<button>` deshabilitado (`setAttribute("disabled", "true")`) si `agotado` es `true`. Prueba la función con un producto agotado e imprime su `outerHTML`.',
    relevanceComment:
      'Crear funciones fábrica de nodos en Vanilla JS es el patrón base que utilizan Design Systems livianos y widgets embebibles.',
    exerciseStarterCode: '',
    exerciseSolution: `function crearTarjetaProducto({ id, nombre, precio, agotado }) {
  const article = document.createElement('article');
  article.classList.add('card');
  article.dataset.id = String(id);
  if (agotado) article.classList.add('agotado');

  const h3 = document.createElement('h3');
  h3.textContent = nombre;

  const spanPrecio = document.createElement('span');
  spanPrecio.className = 'precio';
  spanPrecio.textContent = \`$\${precio}\`;

  const btn = document.createElement('button');
  btn.textContent = agotado ? 'Sin stock' : 'Agregar';
  if (agotado) btn.setAttribute('disabled', 'true');

  article.append(h3, spanPrecio, btn);
  return article;
}

const tarjeta = crearTarjetaProducto({
  id: 77,
  nombre: 'SSD NVMe 1TB',
  precio: 320,
  agotado: true,
});
console.log(tarjeta.outerHTML);`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-d2',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Inserción al Inicio y Eliminación',
    title: 'Sistema de Notificaciones FIFO con prepend() y Límite Máximo',
    content:
      'Dado un contenedor `<ul id="notificaciones">`, implementa `agregarNotificacion(mensaje, max = 3)` que inserte cada nueva alerta al principio usando `.prepend(li)` y, si hay más de `max` elementos, elimine el último hijo (`lastElementChild.remove()`). Agrega 4 notificaciones e imprime los textos que permanecieron.',
    relevanceComment:
      'Limitar la cantidad de nodos vivos en logs o notificaciones evita que la memoria del navegador crezca indefinidamente en dashboards 24/7.',
    exerciseStarterCode: '',
    exerciseSolution: `const lista = document.createElement('ul');
lista.id = 'notificaciones';
document.getElementById('app').appendChild(lista);

function agregarNotificacion(mensaje, max = 3) {
  const li = document.createElement('li');
  li.textContent = mensaje;
  lista.prepend(li);

  // Mantener acotado el número máximo de nodos en el DOM
  while (lista.children.length > max) {
    lista.lastElementChild.remove();
  }
}

agregarNotificacion('1. Sesión iniciada');
agregarNotificacion('2. Archivo subido');
agregarNotificacion('3. Pago confirmado');
agregarNotificacion('4. Reporte generado');

console.log('Notificaciones visibles:', [...lista.children].map((n) => n.textContent));`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-d3',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'classList.toggle con Segundo Parámetro Booleano',
    title: 'Sincronizador de Estado de Validación de Campos de Formulario',
    content:
      'Crea un `<input id="correo">` y un `<span id="error-correo">`. Implementa `actualizarEstadoCampo(input, spanError, esValido, mensaje)` usando `classList.toggle("is-invalid", !esValido)` y `classList.toggle("is-valid", esValido)` además de `aria-invalid`. Pruébalo primero con `false` y luego con `true`.',
    relevanceComment:
      'El segundo argumento booleano de classList.toggle(clase, condicion) elimina bloques if/else repetitivos y hace el estado determinista.',
    exerciseStarterCode: '',
    exerciseSolution: `const input = document.createElement('input');
input.id = 'correo';
const spanError = document.createElement('span');
spanError.id = 'error-correo';

function actualizarEstadoCampo(campo, errorEl, esValido, mensaje) {
  campo.classList.toggle('is-valid', esValido);
  campo.classList.toggle('is-invalid', !esValido);
  campo.setAttribute('aria-invalid', String(!esValido));
  errorEl.textContent = esValido ? '' : mensaje;
}

actualizarEstadoCampo(input, spanError, false, 'Formato de correo inválido');
console.log('Inválido:', input.outerHTML, '| Error:', spanError.textContent);

actualizarEstadoCampo(input, spanError, true, '');
console.log('Válido  :', input.outerHTML, '| Error:', spanError.textContent);`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-d4',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'replaceChildren() para Re-renderizado Limpio',
    title: 'Renderizar Estados Vacíos vs. Lista de Resultados con replaceChildren()',
    content:
      'Implementa `renderResultados(contenedor, items)` que use `.replaceChildren(...)`: si `items` está vacío, debe mostrar `<p class="empty">Sin resultados</p>`; si tiene elementos, debe renderizar un `<li>` por cada ítem. Ejecuta ambos escenarios e imprime `contenedor.innerHTML`.',
    relevanceComment:
      'replaceChildren() es el reemplazo moderno y limpio de innerHTML = "" seguido de múltiples appendChild().',
    exerciseStarterCode: '',
    exerciseSolution: `const contenedor = document.createElement('div');

function renderResultados(target, items) {
  if (items.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'empty';
    vacio.textContent = 'Sin resultados';
    target.replaceChildren(vacio);
    return;
  }

  const nodos = items.map((texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    return li;
  });
  target.replaceChildren(...nodos);
}

renderResultados(contenedor, []);
console.log('Estado vacío:', contenedor.innerHTML);

renderResultados(contenedor, ['JavaScript', 'DOM API']);
console.log('Con datos   :', contenedor.innerHTML);`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-d5',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Helper Declarativo estilo Hyperscript (h)',
    title: 'Crear un Mini-Helper h(tag, attrs, children) en Vanilla JS',
    content:
      'Muchos frameworks y librerías ligeras crean árboles DOM con una función `h(tag, attrs, ...children)`. Implementa `h(tag, attrs = {}, ...children)` que cree el elemento, asigne atributos/clases y agregue hijos (texto u otros elementos). Úsala para construir `<div class="alerta" data-tipo="ok"><strong>Listo:</strong> Guardado</div>`.',
    relevanceComment:
      'Así funcionan internamente JSX/React.createElement, Preact y Hyperscript antes de pasar por un compilador.',
    exerciseStarterCode: '',
    exerciseSolution: `function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [clave, valor] of Object.entries(attrs)) {
    if (clave === 'className') {
      el.className = valor;
    } else if (clave.startsWith('data-')) {
      el.setAttribute(clave, String(valor));
    } else {
      el.setAttribute(clave, String(valor));
    }
  }
  for (const hijo of children) {
    if (typeof hijo === 'string') {
      el.append(hijo);
    } else if (hijo) {
      el.appendChild(hijo);
    }
  }
  return el;
}

const alerta = h(
  'div',
  { className: 'alerta', 'data-tipo': 'ok' },
  h('strong', {}, 'Listo: '),
  'Guardado'
);
console.log('Árbol construido con h():', alerta.outerHTML);`,
    sourceNodeId: 'node-js-402',
  },
  {
    id: 'ex-js402-d6',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Constructor Seguro de Tabla Dinámica',
    title: 'Generar una Tabla de Reporte a Partir de Datos JSON con Cero innerHTML',
    content:
      'Dado un arreglo de objetos `[{ servicio: "API Auth", latencia: "42ms" }, { servicio: "DB Atlas", latencia: "18ms" }]`, construye dinámicamente una `<table>` con `<thead>` y `<tbody>` usando exclusivamente `createElement` y `textContent` para garantizar inmunidad total contra XSS.',
    relevanceComment:
      'Generar tablas de métricas desde JSON usando nodos DOM puros es una práctica estándar en paneles administrativos de alta seguridad.',
    exerciseStarterCode: '',
    exerciseSolution: `const metricas = [
  { servicio: 'API Auth', latencia: '42ms' },
  { servicio: 'DB Atlas', latencia: '18ms' },
];

const tabla = document.createElement('table');
const thead = document.createElement('thead');
const filaHead = document.createElement('tr');
['Servicio', 'Latencia'].forEach((col) => {
  const th = document.createElement('th');
  th.textContent = col;
  filaHead.appendChild(th);
});
thead.appendChild(filaHead);

const tbody = document.createElement('tbody');
metricas.forEach((m) => {
  const tr = document.createElement('tr');
  const td1 = document.createElement('td');
  td1.textContent = m.servicio;
  const td2 = document.createElement('td');
  td2.textContent = m.latencia;
  tr.append(td1, td2);
  tbody.appendChild(tr);
});

tabla.append(thead, tbody);
console.log(tabla.outerHTML);`,
    sourceNodeId: 'node-js-402',
  },
];

// ============================================================================
// OVA 4 · LECCIÓN 3 (les-js-403): EVENTOS, PROPAGACIÓN, DELEGACIÓN Y CustomEvent
// 4 Ejercicios Cortos + 6 Ejercicios de Desarrollo
// ============================================================================

export const EXERCISES_JS_403: LessonBlock[] = [
  // --- 4 EJERCICIOS PROPUESTOS CORTOS ---
  {
    id: 'ex-js403-c1',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'addEventListener y dispatchEvent',
    title: 'Registrar un Listener de Clic y Dispararlo Programáticamente',
    content:
      'Crea un `<button id="btn-contar">Sumar</button>`, declara `let clics = 0`, registra un listener de `"click"` que incremente `clics` y actualice `textContent` del botón, dispara 2 clics con `.click()` e imprime el contador y el texto final.',
    relevanceComment:
      'addEventListener permite adjuntar múltiples listeners independientes al mismo elemento sin sobrescribirse entre sí (a diferencia de onclick).',
    exerciseStarterCode: '',
    exerciseSolution: `const btn = document.createElement('button');
btn.id = 'btn-contar';
btn.textContent = 'Sumar';

let clics = 0;
btn.addEventListener('click', () => {
  clics += 1;
  btn.textContent = \`Clics: \${clics}\`;
});

btn.click();
btn.click();
console.log('Total clics:', clics, '| Texto:', btn.textContent);`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-c2',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'preventDefault() en Formularios',
    title: 'Interceptar un Evento submit con e.preventDefault()',
    content:
      'Crea un `<form id="registro">`, agrega un listener para `"submit"` que llame a `e.preventDefault()` e imprima `"Envío interceptado para validación AJAX"`. Despacha `new Event("submit", { cancelable: true })` y verifica que `evento.defaultPrevented` sea `true`.',
    relevanceComment:
      'En aplicaciones SPA modernas, e.preventDefault() impide que el navegador recargue la página completa al enviar un formulario.',
    exerciseStarterCode: '',
    exerciseSolution: `const form = document.createElement('form');
form.id = 'registro';

form.addEventListener('submit', (e) => {
  e.preventDefault();
  console.log('Envío interceptado para validación AJAX');
});

const ev = new Event('submit', { bubbles: true, cancelable: true });
form.dispatchEvent(ev);
console.log('¿defaultPrevented?:', ev.defaultPrevented);`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-c3',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Opción { once: true } en Listeners',
    title: 'Ejecutar un Listener Una Sola Vez con { once: true }',
    content:
      'Crea un `<button>` de pago único y registra un listener `"click"` con `{ once: true }` que incremente `cobros`. Dispara `.click()` 3 veces seguidas y comprueba que `cobros` solo llegó a `1` (previniendo doble cobro).',
    relevanceComment:
      'La opción nativa { once: true } remueve el listener automáticamente tras su primera ejecución, evitando fugas de memoria y dobles envíos.',
    exerciseStarterCode: '',
    exerciseSolution: `const btnPagar = document.createElement('button');
let cobros = 0;

btnPagar.addEventListener(
  'click',
  () => {
    cobros += 1;
    console.log('Pago procesado #', cobros);
  },
  { once: true }
);

btnPagar.click();
btnPagar.click();
btnPagar.click();
console.log('Total de cobros ejecutados:', cobros); // 1`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-c4',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'e.target vs e.currentTarget',
    title: 'Distinguir e.target de e.currentTarget durante el Burbujeo',
    content:
      'Monta un `<div id="padre">` con un `<button id="hijo">Clic</button>` adentro. Agrega un listener `"click"` en `#padre` que imprima `e.target.id` y `e.currentTarget.id`. Dispara `.click()` sobre `#hijo`.',
    relevanceComment:
      'e.target es siempre el nodo más profundo donde ocurrió el clic; e.currentTarget es el nodo donde se registró el addEventListener.',
    exerciseStarterCode: '',
    exerciseSolution: `const padre = document.createElement('div');
padre.id = 'padre';
const hijo = document.createElement('button');
hijo.id = 'hijo';
padre.appendChild(hijo);

padre.addEventListener('click', (e) => {
  console.log('e.target (origen real)       :', e.target.id);
  console.log('e.currentTarget (el listener):', e.currentTarget.id);
});

hijo.click();`,
    sourceNodeId: 'node-js-403',
  },

  // --- 6 EJERCICIOS DE DESARROLLO ---
  {
    id: 'ex-js403-d1',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Delegación de Eventos (Event Delegation)',
    title: 'Gestionar una Lista Dinámica de Tareas con Un Solo Listener',
    content:
      'Crea un `<ul id="tareas">` y registra UN SOLO listener `"click"` en `ul` que use `e.target.closest("button[data-accion]")` para detectar clics en botones `"completar"` o `"eliminar"`. Luego agrega dinámicamente un `<li>` con un `<button data-accion="completar">` DESPUÉS de registrar el listener y haz `.click()` sobre ese botón.',
    relevanceComment:
      'La delegación de eventos funciona automáticamente incluso para elementos insertados en el DOM minutos después mediante fetch().',
    exerciseStarterCode: '',
    exerciseSolution: `const ul = document.createElement('ul');
ul.id = 'tareas';

// 1 único listener delegado en el padre
ul.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;
  const item = btn.closest('li');
  if (btn.dataset.accion === 'completar') {
    item.classList.toggle('completada');
    console.log('Tarea marcada como completada:', item.dataset.id);
  }
});

// Insertar tarea dinámicamente DESPUÉS de registrar el listener
const li = document.createElement('li');
li.dataset.id = 'T-501';
const btnOk = document.createElement('button');
btnOk.dataset.accion = 'completar';
btnOk.textContent = '✓';
li.appendChild(btnOk);
ul.appendChild(li);

btnOk.click();
console.log('Estado final del <li>:', li.outerHTML);`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-d2',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Orden de Fases: Capturing vs. Bubbling',
    title: 'Comprobar el Orden de Ejecución entre Capturing y Bubbling',
    content:
      'Anida `abuelo > padre > boton`. Registra listeners en `abuelo` (en fase `{ capture: true }` y en fase bubbling normal) y en `boton`. Al ejecutar `boton.click()`, imprime el arreglo de pasos para verificar el orden exacto: `abuelo:capture → boton:target → abuelo:bubble`.',
    relevanceComment:
      'Comprender el orden de fases permite interceptar eventos en la bajada (capturing) para telemetría o bloqueos globales antes de que lleguen al hijo.',
    exerciseStarterCode: '',
    exerciseSolution: `const abuelo = document.createElement('section');
const padre = document.createElement('div');
const boton = document.createElement('button');
padre.appendChild(boton);
abuelo.appendChild(padre);

const orden = [];
abuelo.addEventListener('click', () => orden.push('1. abuelo (capture)'), { capture: true });
boton.addEventListener('click', () => orden.push('2. boton (target)'));
abuelo.addEventListener('click', () => orden.push('3. abuelo (bubble)'));

boton.click();
console.log('Secuencia W3C:', orden);`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-d3',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Control de Burbujeo con stopPropagation()',
    title: 'Evitar que un Clic en un Botón Interno Dispare el Clic de la Tarjeta',
    content:
      'En un e-commerce, hacer clic en `<article class="card">` abre el detalle del producto, pero hacer clic en `<button class="favorito">` dentro de la tarjeta solo debe marcar favorito sin abrir el detalle. Implementa ambos listeners usando `e.stopPropagation()` en `.favorito` y comprueba la salida.',
    relevanceComment:
      'Usa stopPropagation() con precisión quirúrgica únicamente en controles anidados; abusar de él puede romper listeners delegados en ancestros.',
    exerciseStarterCode: '',
    exerciseSolution: `const card = document.createElement('article');
const btnFav = document.createElement('button');
card.appendChild(btnFav);

let abrioDetalle = false;
let marcoFavorito = false;

card.addEventListener('click', () => {
  abrioDetalle = true;
});

btnFav.addEventListener('click', (e) => {
  e.stopPropagation(); // Impide que el clic burbujee hacia la tarjeta
  marcoFavorito = true;
});

btnFav.click();
console.log({ marcoFavorito, abrioDetalle }); // { marcoFavorito: true, abrioDetalle: false }`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-d4',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Eventos Personalizados (CustomEvent)',
    title: 'Desacoplar Dos Componentes Mediante CustomEvent con payload detail',
    content:
      'Crea dos contenedores hermanos dentro de `document.body`: `<section id="catalogo">` y `<aside id="carrito">`. Haz que `document.body` escuche un evento personalizado `"carrito:agregar"` y actualice un contador en `#carrito` con `e.detail`. Luego despacha `new CustomEvent("carrito:agregar", { bubbles: true, detail: { sku: "NB-1", precio: 2500 } })` desde `#catalogo`.',
    relevanceComment:
      'CustomEvent es el estándar nativo de la web para comunicar Web Components y Micro-frontends sin acoplarlos directamente.',
    exerciseStarterCode: '',
    exerciseSolution: `const catalogo = document.createElement('section');
catalogo.id = 'catalogo';
const carrito = document.createElement('aside');
carrito.id = 'carrito';
document.body.append(catalogo, carrito);

let totalCarrito = 0;
document.body.addEventListener('carrito:agregar', (e) => {
  totalCarrito += e.detail.precio;
  carrito.textContent = \`Total: $\${totalCarrito} (último: \${e.detail.sku})\`;
});

// El catálogo emite el evento sin conocer la implementación del carrito
catalogo.dispatchEvent(
  new CustomEvent('carrito:agregar', {
    bubbles: true,
    detail: { sku: 'NB-1', precio: 2500 },
  })
);

console.log('Estado del carrito:', carrito.textContent);`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-d5',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Limpieza de Listeners con removeEventListener',
    title: 'Desuscribir un Listener para Prevenir Fugas de Memoria',
    content:
      'Crea un `<button>` y una función nombrada `onGuardar()`. Regístrala con `addEventListener`, dispárala una vez, luego remuévela con `removeEventListener("click", onGuardar)` y vuelve a disparar `.click()` para demostrar que ya no se ejecuta.',
    relevanceComment:
      'Para poder usar removeEventListener debes conservar la referencia a la misma función; las funciones flecha anónimas inline no pueden removerse individualmente.',
    exerciseStarterCode: '',
    exerciseSolution: `const btn = document.createElement('button');
let ejecuciones = 0;

function onGuardar() {
  ejecuciones += 1;
  console.log('Guardado ejecutado #', ejecuciones);
}

btn.addEventListener('click', onGuardar);
btn.click(); // Ejecuta #1

// Desuscripción limpia pasando exactamente la misma referencia de función
btn.removeEventListener('click', onGuardar);
btn.click(); // No vuelve a ejecutarse

console.log('Ejecuciones totales:', ejecuciones);`,
    sourceNodeId: 'node-js-403',
  },
  {
    id: 'ex-js403-d6',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Sistema de Pestañas (Tabs) Accesible con Delegación',
    title: 'Implementar un Componente de Pestañas (Tabs) Controlado por data-tab',
    content:
      'Crea una barra `<div id="tabs">` con 2 botones (`data-tab="info"` y `data-tab="specs"`) y 2 paneles (`data-panel="info"` y `data-panel="specs"`). Implementa un listener delegado en `#tabs` que al hacer clic en cualquier botón actualice `aria-selected` y la clase `"activo"` en el botón y panel correspondiente. Simula clic en `"specs"`.',
    relevanceComment:
      'Este patrón de pestañas accesible con atributos ARIA y delegación es uno de los retos técnicos más frecuentes en entrevistas Frontend.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <div id="tabs">
    <button data-tab="info" class="activo" aria-selected="true">Info</button>
    <button data-tab="specs" aria-selected="false">Especificaciones</button>
  </div>
  <section data-panel="info" class="activo">Resumen general</section>
  <section data-panel="specs">16GB RAM · NVMe</section>
\`;

const tabs = document.getElementById('tabs');
tabs.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-tab]');
  if (!btn) return;
  const targetTab = btn.dataset.tab;

  document.querySelectorAll('[data-tab]').forEach((b) => {
    const activo = b.dataset.tab === targetTab;
    b.classList.toggle('activo', activo);
    b.setAttribute('aria-selected', String(activo));
  });

  document.querySelectorAll('[data-panel]').forEach((p) => {
    p.classList.toggle('activo', p.dataset.panel === targetTab);
  });
});

// Simular clic del usuario en la segunda pestaña
document.querySelector('[data-tab="specs"]').click();
console.log('Panel activo:', document.querySelector('[data-panel].activo').textContent);`,
    sourceNodeId: 'node-js-403',
  },
];

// ============================================================================
// OVA 4 · LECCIÓN 4 (les-js-404): RENDIMIENTO, DocumentFragment Y ESTADO → DOM
// 4 Ejercicios Cortos + 6 Ejercicios de Desarrollo
// ============================================================================

export const EXERCISES_JS_404: LessonBlock[] = [
  // --- 4 EJERCICIOS PROPUESTOS CORTOS ---
  {
    id: 'ex-js404-c1',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Inserción por Lotes con DocumentFragment',
    title: 'Insertar 5 Elementos en Un Solo Reflow con DocumentFragment',
    content:
      'Crea un `const fragment = document.createDocumentFragment()`, agrega 5 elementos `<li>` numerados del 1 al 5 dentro del fragmento y al final haz un único `ul.appendChild(fragment)`. Imprime `ul.children.length` y verifica que `fragment.children.length` queda en `0` tras montarlo.',
    relevanceComment:
      'DocumentFragment vive fuera del árbol visible: acumula todos los nodos en memoria y los transfiere al DOM en una sola operación de layout.',
    exerciseStarterCode: '',
    exerciseSolution: `const ul = document.createElement('ul');
const fragment = document.createDocumentFragment();

for (let i = 1; i <= 5; i++) {
  const li = document.createElement('li');
  li.textContent = \`Ítem #\${i}\`;
  fragment.appendChild(li);
}

// 1 sola inserción al árbol DOM vivo
ul.appendChild(fragment);
console.log('Hijos en <ul>    :', ul.children.length);
console.log('Hijos en fragment:', fragment.children.length); // 0`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-c2',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Patrón Estado → Renderizado',
    title: 'Sincronizar un Contador desde un Objeto de Estado hacia el DOM',
    content:
      'Declara `const state = { contador: 0 }` y una función `render()` que refleje `state.contador` en un `<span id="valor">`. Nunca leas el número desde el DOM para sumarlo: crea `incrementar()` que modifique `state.contador += 1` y llame a `render()`.',
    relevanceComment:
      'Tratar el estado en JS como única fuente de verdad (Single Source of Truth) elimina inconsistencias entre la vista y los datos.',
    exerciseStarterCode: '',
    exerciseSolution: `const span = document.createElement('span');
span.id = 'valor';
const state = { contador: 0 };

function render() {
  span.textContent = \`Total: \${state.contador}\`;
}

function incrementar() {
  state.contador += 1;
  render();
}

incrementar();
incrementar();
console.log('DOM sincronizado:', span.textContent);`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-c3',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Estilos por Clases vs Estilos Inline',
    title: 'Aplicar Cambios Visuales en Lote Mediante una Clase CSS',
    content:
      'En lugar de mutar múltiples propiedades inline (`el.style.color`, `el.style.padding`, `el.style.border`) que pueden provocar múltiples recálculos de estilo, crea un `<div class="panel">` y aplica un único cambio de estado con `classList.add("modo-oscuro")` y `dataset.tema = "dark"`. Imprime `outerHTML`.',
    relevanceComment:
      'Agrupar cambios de apariencia en clases CSS o atributos data-tema reduce el trabajo del motor de estilos del navegador.',
    exerciseStarterCode: '',
    exerciseSolution: `const panel = document.createElement('div');
panel.className = 'panel';

// Un solo cambio semántico en vez de múltiples mutaciones inline de .style
panel.classList.add('modo-oscuro');
panel.dataset.tema = 'dark';

console.log('Elemento actualizado:', panel.outerHTML);`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-c4',
    type: 'exercise',
    exerciseCategory: 'corto',
    exerciseDifficulty: 'Básico',
    exerciseTopic: 'Búsqueda Rápida con Índice por data-id',
    title: 'Actualizar Un Solo Nodo Específico sin Re-renderizar Toda la Lista',
    content:
      'Monta una lista `<ul>` con 3 `<li data-id="1">`, `data-id="2"` y `data-id="3"`. Implementa `actualizarPrecio(id, nuevoPrecio)` que seleccione directamente `li[data-id="${id}"]` y actualice únicamente su `textContent` sin reconstruir los otros nodos.',
    relevanceComment:
      'Las actualizaciones quirúrgicas (fine-grained updates) son la técnica detrás del alto rendimiento de frameworks modernos como SolidJS y Svelte.',
    exerciseStarterCode: '',
    exerciseSolution: `document.body.innerHTML = \`
  <ul id="precios">
    <li data-id="1">$100</li>
    <li data-id="2">$200</li>
    <li data-id="3">$300</li>
  </ul>
\`;

function actualizarPrecio(id, nuevoPrecio) {
  const nodo = document.querySelector(\`#precios li[data-id="\${id}"]\`);
  if (nodo) nodo.textContent = \`$\${nuevoPrecio}\`;
}

actualizarPrecio(2, 245);
console.log([...document.querySelectorAll('#precios li')].map((li) => li.textContent));`,
    sourceNodeId: 'node-js-404',
  },

  // --- 6 EJERCICIOS DE DESARROLLO ---
  {
    id: 'ex-js404-d1',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Renderizado Masivo con DocumentFragment',
    title: 'Renderizar un Catálogo de 50 Ítems en Un Único Commit DOM',
    content:
      'Genera un arreglo de 50 productos (`Producto 1` a `Producto 50`). Escribe `renderCatalogo(contenedor, productos)` que construya todas las tarjetas dentro de un `DocumentFragment`, reemplace el contenido de `contenedor` con `replaceChildren(fragment)` y muestre el total renderizado junto con el primer y último elemento.',
    relevanceComment:
      'Combinar DocumentFragment + replaceChildren() permite actualizar listas extensas en un único ciclo de pintura del navegador.',
    exerciseStarterCode: '',
    exerciseSolution: `const productos = Array.from({ length: 50 }, (_, idx) => ({
  id: idx + 1,
  nombre: \`Producto \${idx + 1}\`,
}));

const contenedor = document.createElement('ul');

function renderCatalogo(target, lista) {
  const frag = document.createDocumentFragment();
  for (const prod of lista) {
    const li = document.createElement('li');
    li.dataset.id = String(prod.id);
    li.textContent = prod.nombre;
    frag.appendChild(li);
  }
  target.replaceChildren(frag);
}

renderCatalogo(contenedor, productos);
console.log('Total montados:', contenedor.children.length);
console.log('Primero:', contenedor.firstElementChild.textContent, '| Último:', contenedor.lastElementChild.textContent);`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-d2',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Filtro Reactivo en Tiempo Real (Estado → Vista)',
    title: 'Buscador en Vivo sobre un Catálogo sin Mutar los Datos Originales',
    content:
      'Dado un catálogo de 4 cursos (`"JavaScript DOM"`, `"Bases de Datos NoSQL"`, `"Eventos Web"`, `"APIs REST"`), implementa `filtrarYRenderizar(termino)` que filtre el arreglo en memoria y actualice un `<ul id="lista">` mediante `DocumentFragment`. Prueba buscando `"dom"` y luego `"web"`.',
    relevanceComment:
      'Separar los datos maestros del subconjunto filtrado permite búsquedas instantáneas y reversibles sin perder nunca elementos originales.',
    exerciseStarterCode: '',
    exerciseSolution: `const cursos = [
  'JavaScript DOM',
  'Bases de Datos NoSQL',
  'Eventos Web',
  'APIs REST',
];
const lista = document.createElement('ul');

function filtrarYRenderizar(termino) {
  const q = termino.trim().toLowerCase();
  const coincidencias = cursos.filter((c) => c.toLowerCase().includes(q));
  const frag = document.createDocumentFragment();
  coincidencias.forEach((nombre) => {
    const li = document.createElement('li');
    li.textContent = nombre;
    frag.appendChild(li);
  });
  lista.replaceChildren(frag);
}

filtrarYRenderizar('dom');
console.log('Filtro "dom":', [...lista.children].map((n) => n.textContent));

filtrarYRenderizar('web');
console.log('Filtro "web":', [...lista.children].map((n) => n.textContent));`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-d3',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Debounce para Optimizar Eventos Frecuentes',
    title: 'Implementar una Función debounce(fn, delay) para Inputs de Búsqueda',
    content:
      'En buscadores de producción, consultar la API o re-renderizar el DOM en cada tecla satura el navegador. Implementa una función `crearControladorBusqueda(callback)` con cancelación de llamadas previas (patrón debounce lógico con contador de versión/token) para descartar resultados obsoletos y aceptar solo la última búsqueda.',
    relevanceComment:
      'Controlar la vigencia de las búsquedas (debounce + request cancellation) evita condiciones de carrera (race conditions) en barras de búsqueda reales.',
    exerciseStarterCode: '',
    exerciseSolution: `const salida = document.createElement('div');
let versionActual = 0;

function simularRespuestaBusqueda(version, resultados) {
  // Descarta respuestas viejas que llegaron fuera de orden
  if (version !== versionActual) {
    console.log(\`Respuesta obsoleta v\${version} ignorada\`);
    return;
  }
  salida.textContent = resultados.join(', ');
}

function buscar(termino) {
  versionActual += 1;
  return versionActual;
}

const v1 = buscar('ja');
const v2 = buscar('javascript');

simularRespuestaBusqueda(v1, ['Java', 'Jardín']); // Ignorada por obsoleta
simularRespuestaBusqueda(v2, ['JavaScript DOM']); // Aplicada
console.log('Vista final consistente:', salida.textContent);`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-d4',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Intermedio',
    exerciseTopic: 'Virtualización Básica (Windowing)',
    title: 'Renderizar Solo la Ventana Visible de Una Lista de 10.000 Registros',
    content:
      'Si tienes 10.000 filas, montarlas todas degrada el rendimiento. Implementa `renderVentana(contenedor, totalDatos, inicio, cantidadVisible)` que solo cree en el DOM los nodos desde `inicio` hasta `inicio + cantidadVisible` (ej. 5 nodos en vez de 10.000) usando `DocumentFragment`.',
    relevanceComment:
      'La virtualización (windowing) es el secreto de aplicaciones como Slack, TanStack Virtual y listas infinitas móviles para mantener 60 FPS.',
    exerciseStarterCode: '',
    exerciseSolution: `const datos = Array.from({ length: 10000 }, (_, i) => \`Registro #\${i + 1}\`);
const viewport = document.createElement('ul');

function renderVentana(target, lista, inicio, cantidadVisible) {
  const frag = document.createDocumentFragment();
  const slice = lista.slice(inicio, inicio + cantidadVisible);
  slice.forEach((texto, idx) => {
    const li = document.createElement('li');
    li.dataset.index = String(inicio + idx);
    li.textContent = texto;
    frag.appendChild(li);
  });
  target.replaceChildren(frag);
}

renderVentana(viewport, datos, 500, 5);
console.log('Nodos reales en DOM (de 10.000):', viewport.children.length);
console.log('Ventana visible:', [...viewport.children].map((n) => n.textContent));`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-d5',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Reconciliación Quirúrgica con Map por Clave',
    title: 'Sincronizar Nodos DOM Existentes con un Map(id → Element) sin Destruirlos',
    content:
      'Mantén un `Map` que asocie `id -> nodo <li>`. Implementa `sincronizarLista(ul, items)` que actualice el `textContent` si el `<li>` ya existe en el `Map`, cree uno nuevo si no existe y elimine del DOM los `id` que desaparecieron de `items`. Verifica que la referencia del nodo persistido sea exactamente la misma (`===`).',
    relevanceComment:
      'Usar claves únicas (keys) para reutilizar nodos DOM existentes preserva el foco de inputs, animaciones CSS y estado de scroll (el mismo principio de key en React/Vue).',
    exerciseStarterCode: '',
    exerciseSolution: `const ul = document.createElement('ul');
const cacheNodos = new Map();

function sincronizarLista(contenedor, items) {
  const idsActivos = new Set(items.map((i) => i.id));

  // 1. Remover nodos que ya no existen en el estado
  for (const [id, nodo] of cacheNodos.entries()) {
    if (!idsActivos.has(id)) {
      nodo.remove();
      cacheNodos.delete(id);
    }
  }

  // 2. Reutilizar o crear nodos preservando identidad en memoria
  for (const item of items) {
    let li = cacheNodos.get(item.id);
    if (!li) {
      li = document.createElement('li');
      li.dataset.id = item.id;
      cacheNodos.set(item.id, li);
      contenedor.appendChild(li);
    }
    if (li.textContent !== item.titulo) {
      li.textContent = item.titulo;
    }
  }
}

sincronizarLista(ul, [{ id: 'a', titulo: 'Inicial' }, { id: 'b', titulo: 'Temporal' }]);
const refOriginalA = cacheNodos.get('a');

sincronizarLista(ul, [{ id: 'a', titulo: 'Actualizado' }, { id: 'c', titulo: 'Nuevo' }]);
console.log('¿Reutilizó el mismo nodo DOM para "a"?:', cacheNodos.get('a') === refOriginalA);
console.log('Lista reconciliada:', [...ul.children].map((n) => \`\${n.dataset.id}:\${n.textContent}\`));`,
    sourceNodeId: 'node-js-404',
  },
  {
    id: 'ex-js404-d6',
    type: 'exercise',
    exerciseCategory: 'desarrollo',
    exerciseDifficulty: 'Avanzado',
    exerciseTopic: 'Mini-Store Reactivo en Vanilla JavaScript',
    title: 'Construir un Mini-Store Reactivo que Re-renderiza el DOM Automáticamente',
    content:
      'Crea una función `crearStore(estadoInicial)` con métodos `getState()`, `subscribe(listener)` y `setState(parcial)`. Suscribe una función `render()` que actualice un `<div id="resumen">` con la cantidad de productos y el usuario activo cada vez que cambie el estado.',
    relevanceComment:
      'Este patrón Observer/Pub-Sub de 15 líneas es el corazón conceptual de librerías modernas de gestión de estado como Zustand y Redux.',
    exerciseStarterCode: '',
    exerciseSolution: `function crearStore(inicial) {
  let estado = { ...inicial };
  const suscriptores = new Set();

  return {
    getState: () => estado,
    subscribe: (fn) => {
      suscriptores.add(fn);
      return () => suscriptores.delete(fn);
    },
    setState: (parcial) => {
      estado = { ...estado, ...parcial };
      suscriptores.forEach((fn) => fn(estado));
    },
  };
}

const resumen = document.createElement('div');
const store = crearStore({ usuario: 'Invitado', items: 0 });

store.subscribe((s) => {
  resumen.textContent = \`Usuario: \${s.usuario} | Carrito: \${s.items} ítems\`;
});

store.setState({ usuario: 'Camila', items: 3 });
console.log('DOM reactivo:', resumen.textContent);`,
    sourceNodeId: 'node-js-404',
  },
];
