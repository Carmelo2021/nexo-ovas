# Benchmark e Ideas de Proyectos PKM, Lienzos Visuales y Personal LMS para NexoOVA Studio

Análisis de los proyectos más destacados en la intersección de **Personal Knowledge Management (PKM)**, **Lienzos Visuales** y **Personal LMS / Libros Interactivos**, adaptado a la arquitectura documental NoSQL de **NexoOVA Studio** (`users`, `ovas`, `knowledge_graphs`, `karpathy_brains`).

Actualmente **NexoOVA Studio** combina tres mundos que rara vez están unidos en una sola herramienta: un **Lienzo en Grafo** (estilo Obsidian Canvas), el **Karpathy Brain 3D** (inspirado en el patrón *LLM Wiki* de Andrej Karpathy: `index.md`, `raw/`, `wiki/`, `labs/`, `lint/practice/`) y un **Constructor/Lector de OVAs ejecutable** sin cuentas de aprendices.

---

## 1. Proyectos Similares de Referencia (Benchmark)

| Proyecto | Categoría | Qué hace mejor y por qué es referente |
| :--- | :--- | :--- |
| **Heptabase** | PKM Espacial & Investigación | El estándar de oro en aprendizaje visual: permite dividir fuentes (PDFs, citas, apuntes) en tarjetas atómicas, agruparlas en pizarras anidadas y sintetizarlas en documentos. |
| **Scrintal** | Lienzo Visual → Documento | Destaca por su **Vista Dual (Split View)**: puedes ver el lienzo de tarjetas a la izquierda y el documento lineal a la derecha al mismo tiempo, arrastrando tarjetas para armar capítulos. |
| **AFFiNE** | Híbrido Notion + Miro | Permite alternar cualquier página entre **"Modo Documento" (Page Mode)** y **"Modo Pizarra" (Edgeless Mode)** con un solo clic, además de un **Modo Presentación** directo desde los bloques. |
| **LiaScript** | Personal LMS Serverless | Convierte contenido estructurado en cursos interactivos con **Narración por Voz (Text-to-Speech)**, **ejercicios Cloze (rellenar huecos en código)**, **aserciones automáticas** en snippets y exportación **SCORM / HTML autónomo**. |
| **Jupyter Book / MyST** | Libro Técnico Ejecutable | Combina prosa académica con celdas de código vivas, **bloques desplegables de pistas graduales** (*Hint 1 → Hint 2 → Solución*) y referencias cruzadas con previsualización al pasar el cursor. |
| **RemNote** | PKM de Estudio Activo | Convierte definiciones y conceptos clave del texto en **Tarjetas de Memoria Activa (Flashcards)** y **Oclusión de Imágenes / Código** para que el estudiante se autoevalúe mientras lee. |
| **Karpathy LLM Wiki & Eureka Labs** | Segundo Cerebro Compuesto | Reduce la entropía de las notas (`raw/` → `wiki/`), mantiene un **índice vivo con backlinks (`[[concepto]]`)**, detecta **nodos huérfanos o sin ejercicios (`lint/`)** y ofrece un **Asistente Contextual** sobre el material del curso. |

---

## 2. Ideas de Alto Impacto para Traer a NexoOVA Studio

Todas estas ideas encajan en el modelo NoSQL actual (`users`, `ovas`, `knowledge_graphs`, `karpathy_brains`) **sin necesitar cuentas de estudiantes ni guardar avances en base de datos**:

### A. Del mundo PKM & Lienzos Visuales (Heptabase, Scrintal, Karpathy LLM Wiki)

1. **Vista Dividida (Split-Screen: Grafo / Brain + Editor OVA en vivo)** *(inspirado en Scrintal & Heptabase)*:
   - Permitir abrir en pantalla dividida el **Lienzo en Grafo (o el Brain)** a la izquierda y la **Lección de la OVA** a la derecha para arrastrar nodos o bloques directamente hacia la lección sin cambiar de pestaña.
2. **Wikilinks Bidireccionales `[[Concepto]]` con Popover de Previsualización** *(inspirado en Obsidian & MyST)*:
   - Permitir que en el editor de texto enriquecido el instructor enlace cualquier otro nodo o bloque de la misma OVA escribiendo `[[` (o con un botón `+ Concepto`). Cuando el estudiante pasa el cursor sobre el término en el portal público, ve una tarjeta flotante con la definición o fórmula sin perder el hilo de lectura.
3. **Auditoría Pedagógica del Brain (`Karpathy Lint Health Check`)** *(inspirado en Karpathy LLM Wiki `lint/`)*:
   - Un botón en el **Karpathy Brain Studio** que analice automáticamente el cerebro de la OVA del instructor y le muestre alertas de calidad:
     - *Nodos huérfanos* (sin conexión al núcleo o a una lección).
     - *Lecciones sin fuentes `raw/`* (sin citas bibliográficas ni videos).
     - *Conceptos `wiki/` sin reto práctico en `lint/practice/`* o sin preguntas en el quiz.
4. **Bandeja de Captura Rápida ("Quick Inbox / Scratchpad" para el Instructor)** *(inspirado en Heptabase & Logseq)*:
   - Un panel flotante rápido donde el instructor pega fragmentos de libros, enlaces o ideas sueltas en bruto (`raw/`), y con un clic los convierte en nodos del grafo o en bloques de cita/código dentro de una lección.

### B. Del mundo Libros Técnicos Ejecutables (LiaScript, Jupyter Book, Exercism)

5. **Casos de Prueba Automáticos (Unit Tests / Assertions) en los Snippets JS** *(inspirado en Exercism & LiaScript)*:
   - Ahora mismo los 135 ejercicios empiezan en blanco y el estudiante pulsa **Ejecutar Código** para ver su `console.log`.
   - Se puede añadir validación opcional en tiempo real: al pulsar **"Verificar mi Código"**, el sandbox evalúa si la salida o variable del estudiante cumple con el resultado esperado (mostrando un badge verde `✓ Reto Superado` o qué caso falló, 100 % en memoria del navegador).
6. **Pistas Progresivas en Cascada antes de Ver la Solución** *(inspirado en Jupyter Book & Educative.io)*:
   - En lugar de saltar directamente del editor en blanco a la solución completa, ofrecer 2 niveles previos:
     1. 💡 *Ver Pista Conceptual* (`relevanceComment`).
     2. 🧩 *Ver Estructura / Esqueleto parcial* (muestra solo las firmas o comentarios guía `// Paso 1...`).
     3. ✅ *Ver Solución Oficial Paso a Paso* (`exerciseSolution`).
7. **Modo "Rellenar el Hueco en el Código" (Cloze Code Challenge)** *(inspirado en LiaScript & RemNote)*:
   - Una opción en los bloques de código o ejercicios donde el estudiante puede activar **"Modo Práctica Cloze"**: oculta palabras clave de Vanilla JS (`map`, `filter`, `const`, `===`, `async`) convirtiéndolas en pequeños campos editables dentro del código para practicar sintaxis rápidamente.

### C. Del mundo Personal LMS & Experiencia de Estudio (AFFiNE, RemNote, LiaScript)

8. **Modo Presentación / Diapositivas de Clase (1-Clic para el Instructor)** *(inspirado en AFFiNE & LiaScript)*:
   - Un botón **"Modo Presentación / Proyector"** en el portal o en el editor para cuando el instructor está proyectando la OVA en el salón de clase: convierte cada sección (`heading` + sus bloques, diagramas y código ejecutable) en diapositivas limpias a pantalla completa navegables con las flechas del teclado (`←` / `→`).
9. **Modo Flashcards de Repaso Rápido (Generadas al Vuelo desde la Lección)** *(inspirado en RemNote)*:
   - Sin guardar nada en base de datos, generar automáticamente al final de cada lección un mazo interactivo de **Tarjetas de Repaso (Flashcards)** a partir de los bloques de cita (`quote`), subtítulos (`heading`), callouts y preguntas del quiz para que el estudiante pueda voltear tarjetas (*Pregunta / Respuesta*) antes de presentar el quiz.
10. **Lectura por Voz de la Lección (Web Speech API / Audio-OVA)** *(inspirado en LiaScript)*:
    - Un control compacto en la cabecera de cada lección (**"🔊 Escuchar Lección"**) que utiliza el motor nativo de síntesis de voz en español del navegador (`window.speechSynthesis`) resaltando el párrafo actual mientras lee la teoría.
11. **Paleta de Comandos Global (`Ctrl + K`) y Buscador Instantáneo de Conceptos, Snippets y Quices** *(inspirado en Obsidian & Raycast)*:
    - Un buscador instantáneo (`Ctrl + K`) tanto para el estudiante como para el instructor que busca dentro de todos los párrafos, bloques de código, los 135 ejercicios y las citas bibliográficas de las OVAs publicadas, saltando directamente al bloque exacto.
12. **Exportación de OVA como Paquete HTML Autónomo de 1 Solo Archivo (Offline-First / LMS)** *(inspirado en LiaScript & Quarto)*:
    - Además del PDF actual, permitir descargar una OVA como un `.html` interactivo autocontenido (con su lector, buscador, diagramas SVG, quices interactivos y sandbox de Vanilla JS funcionando sin internet), listo para abrir en cualquier computador o subir a Zajuna / Moodle.
