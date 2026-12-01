# BITÁCORA DE USO DE IA — Ejercicio 2: Consola Inteligente de Inventario y Dependencias

## Etapa 0 — Planificación y Configuración Inicial

### Interacción 1
- **Solicitud del estudiante:** El estudiante solicitó crear `AGENTS.md` con la rúbrica del Ejercicio 2 y proponer un plan de trabajo por etapas que garantice su participación activa en cada decisión.
- **Resultado:** Se creó `AGENTS.md` con los requerimientos, ponderación y reglas de colaboración. Se propuso un plan de 5 etapas ajustado al tiempo disponible.

### Interacción 2
- **Solicitud del estudiante:** El estudiante pidió aclarar la Etapa 1 mediante opciones concretas (con una opción recomendada en cada punto) e iniciar `BITACORA-IA.md` registrando sus prompts corregidos y resultados compactos.
- **Resultado:** Se explicó la Etapa 1, se creó `BITACORA-IA.md` y se presentaron opciones para disponibilidad, costos acumulados, impacto de dependencias y rubro del inventario.

---

## Etapa 1 — Definición y Revisión de Reglas de Negocio

### Interacción 3
- **Solicitud del estudiante:** El estudiante seleccionó las reglas de disponibilidad estricta, costo acumulado recursivo con protección y propagación de bloqueo. Además, consultó si el rubro debía ser obligatoriamente de informática.
- **Resultado:** Se confirmó que el rubro es libre y se auditaron las reglas propuestas, señalando dos casos borde: precedencia de precio en kits y valor por defecto cuando falta `stockMinimo`.

### Interacción 4
- **Solicitud del estudiante:** El estudiante eligió el rubro **Cafetería / Pastelería**, aceptó los dos ajustes de la auditoría para cerrar la Etapa 1 y solicitó redactar la bitácora en tercera persona (*"El estudiante..."*).
- **Resultado:** Se actualizaron el estilo de la bitácora y las reglas oficiales del proyecto:
  1. **Disponibilidad:** `stock < 0` o nulo → `Inválido`; `0` → `Sin stock`; `< stockMinimo` → `Stock bajo`; `>= stockMinimo` → `Disponible`. Si falta `stockMinimo`, se asume `1` con alerta de registro incompleto.
  2. **Costos en kits:** Suma recursiva de `(costo del insumo × cantidad)` incluyendo sub-kits. Si falta un insumo o existe ciclo, se marca `Incompleto/Error` mostrando el costo parcial calculado.
  3. **Dependencias e impacto:** Si un insumo está sin stock, inválido, inexistente o en ciclo, el kit que depende de él queda `Afectado/Bloqueado` y se reporta en el análisis de impacto.

### Interacción 5
- **Solicitud del estudiante:** El estudiante corrigió a la IA por proponer el esquema completo de la Etapa 2 sin su participación previa, y solicitó reforzar en `AGENTS.md` la obligación de dejarlo participar y no planificar todo en solitario.
- **Resultado:** Se actualizó `AGENTS.md` con la regla explícita de co-diseño y se cedió al estudiante la definición de categorías, moneda y artículos clave para la Etapa 2.

## Etapa 2 — Modelado y Generación de Datos

### Interacción 6
- **Solicitud del estudiante:** El estudiante solicitó ayuda para construir una estructura JSON con al menos 20 artículos y sus relaciones.
- **Resultado:** Se presentó un esquema base por artículo y se consultó al estudiante por la moneda, cantidad de artículos y categorías antes de generar el archivo final.

### Interacción 7
- **Solicitud del estudiante:** El estudiante seleccionó moneda **CLP**, 24 artículos, y exigió verificar que el conjunto incluya las 8 situaciones problemáticas obligatorias (sin stock, cantidades negativas/inválidas, dependencias inexistentes, circulares, kits con insumos faltantes, costos extremos, descripciones extensas y registros sin campos opcionales).
- **Resultado:** Se generó `src/data/inventory.json` con 24 artículos de Cafetería/Pastelería en CLP cubriendo los 8 casos borde y se entregó un mapa de verificación por ID para auditoría del estudiante.

## Etapa 3 — Desarrollo de la Lógica de Negocio

### Interacción 8
- **Solicitud del estudiante:** El estudiante aprobó pasar a la Etapa 3 manteniendo su participación activa y pidió explicar los pasos a seguir considerando sus decisiones previas.
- **Resultado:** Se detallaron los 3 pasos de la Etapa 3 (inicialización de Astro + Tailwind v4.3, motor de reglas en TypeScript y verificación con casos concretos) y se consultaron dos definiciones de comportamiento antes de programar.

### Interacción 9
- **Solicitud del estudiante:** El estudiante seleccionó el análisis de impacto transitivo (en cadena) y autorizó inicializar Astro + Tailwind CSS v4.3, implementar la lógica en `src/lib/inventory.ts` y ejecutar pruebas de verificación.
- **Resultado:** Se configuró Astro con `@tailwindcss/vite` (`tailwindcss@^4.3.0`), se implementó el motor de análisis de inventario con recursión protegida, detección de ciclos/faltantes y grafo inverso de impacto transitivo, y se crearon pruebas unitarias sobre los 24 artículos.

## Etapa 4 — Diseño y Desarrollo de la Interfaz

### Interacción 10
- **Solicitud del estudiante:** El estudiante detuvo el avance para aclarar qué significa "consola administrativa" según la rúbrica, confirmar si se trata de una página web, consultar si el diseño debía ser corporativo y pedir ejemplos reales.
- **Resultado:** Se aclaró que corresponde a una aplicación web tipo dashboard (ej. Shopify, Notion/Airtable, Vercel Console) y que el estilo visual es libre mientras sea claro, funcional y responsive. Se ofrecieron alternativas visuales acordes al rubro de Cafetería/Pastelería.

### Interacción 11
- **Solicitud del estudiante:** El estudiante eligió el estilo visual **cálido cafetería** con **iconos SVG** y solicitó continuar tomando decisiones explícitas sobre la estructura y comportamiento del frontend antes de implementarlo.
- **Resultado:** Se consultaron 4 decisiones de diseño de interfaz: vista inicial por defecto, ubicación de alertas críticas, formato del detalle de artículo y comportamiento de filtros/búsqueda.

### Interacción 12
- **Solicitud del estudiante:** El estudiante definió el diseño completo del frontend: vista Tabla por defecto con alternancia SVG a Tarjetas, panel superior de Alertas Críticas clicables, drawer lateral derecho con detalle/dependencias/impacto en cadena, y filtros combinables en tiempo real con botón de limpieza.
- **Resultado:** Se implementaron `src/layouts/Layout.astro` y `src/pages/index.astro` con estética cálida de cafetería, Tailwind CSS v4.3, iconos SVG, estado coherente entre vistas, manejo de textos extensos y estados vacíos.

## Etapa 5 — Auditoría, Mejoras de UX y Pruebas

### Interacción 13
- **Solicitud del estudiante:** Al revisar la consola en vivo (`http://localhost:4321/`), el estudiante detectó que los indicadores KPI deben ser más descriptivos para usuarios nuevos. Solicitó planificar un componente de tooltip tipo bocadillo suave con colita (hover de ~1s en escritorio) que explique qué significa cada indicador y qué implica para la empresa, contemplando además una solución funcional para dispositivos móviles.
- **Resultado:** Se propuso el diseño de `src/components/Tooltip.astro` con estética cálida de cafetería, delay de ~1s en escritorio y botón interactivo `ⓘ` táctil para móviles, quedando a la espera de confirmación y del resto de ajustes del estudiante.

### Interacción 14
- **Solicitud del estudiante:** El estudiante aprobó el diseño del componente `Tooltip.astro` y pidió centrarse únicamente en implementarlo antes de pasar a los siguientes ajustes.
- **Resultado:** Se creó `src/components/Tooltip.astro` con globo cálido de cafetería, colita triangular, retardo de 850ms en hover de escritorio y apertura táctil vía ícono `ⓘ` en móviles, integrándolo en las 6 tarjetas KPI de `src/pages/index.astro`.

### Interacción 15 (Auditoría y Corrección de IA)
- **Solicitud del estudiante:** Al auditar en escritorio y móvil, el estudiante detectó 3 defectos en la implementación de la IA: (1) el tooltip en PC tapaba el número del KPI sin repetir el valor actual, (2) en móvil la colita no aparecía, el hover fantasma provocaba parpadeo al tocar y el globo no se cerraba fácilmente, y (3) la barra de desarrollo de Astro (`astro-dev-toolbar`) ensuciaba la parte inferior.
- **Resultado:** Se desactivó `devToolbar` en `astro.config.mjs`, se agregó la prop `estadoActual` a cada KPI para mostrar el valor en vivo dentro del globo, y se reescribió `Tooltip.astro` usando `pointerType === 'mouse'` para aislar el hover, colita visible en móvil, autoajuste al ancho de pantalla, botón `×` táctil y cierre al tocar fuera.

### Interacción 16 (Auditoría Responsive)
- **Solicitud del estudiante:** Al probar en vista móvil, el estudiante reportó con captura de pantalla que la tabla se recortaba horizontalmente y los IDs se partían en dos líneas.
- **Resultado:** Se adaptó la tabla de `src/pages/index.astro` para ocultar columnas secundarias en `< md` (`Categoría`, `Stock`, `Relaciones`), compactando esa información dentro de la celda principal y aplicando `whitespace-nowrap` a los IDs, eliminando el recorte horizontal en móviles.

### Interacción 17 (Auditoría de Lógica y Presentación)
- **Solicitud del estudiante:** El estudiante solicitó ejecutar la auditoría formal de la Etapa 5 para detectar posibles errores de lógica y presentación.
- **Resultado:** La auditoría detectó dos defectos reales: (1) `evaluarArticulo()` omitía validar dependencias cuando `tipo === 'individual'`, dejando sin protección a artículos como `KIT-006` que sí tienen dependencias; (2) los `<select>` de filtros solo escuchaban el evento `input` en lugar de `input` + `change` para compatibilidad móvil. Se propuso corregir ambos y re-ejecutar las pruebas.

### Interacción 18 (Auditoría Completa de QA Visual y Funcional)
- **Solicitud del estudiante:** El estudiante solicitó una auditoría completa de QA (lógica, compatibilidad, legibilidad, UX y revisión visual real en PC y móvil) aplicando las correcciones sin saltar a etapas posteriores.
- **Resultado:**
  - **Lógica:** Se corrigió `evaluarArticulo()` en `src/lib/inventory.ts` para evaluar dependencias siempre que existan, se corrigió `KIT-006` a `tipo: "kit"`, y se amplió la suite a **7/7 pruebas aprobadas**.
  - **QA Visual en navegador (`1280×800` y `390×844`):** Se verificaron 0 errores de consola, filtros combinables, vista tarjetas y drawer. Se detectaron y corrigieron 5 bugs visuales: (1) scroll horizontal global causado por el drawer cerrado (`overflow-x-hidden` + clase `invisible`), (2) header sticky excesivo en móvil (`sm:sticky`), (3) pill duplicada `dato invalido` en `EMP-003` (deduplicación por tipo), (4) truncamiento agresivo de títulos en tabla móvil (`line-clamp-2`), y (5) espaciado de KPI #4 y margen de tooltips frente al scrollbar derecho.

### Interacción 19 (Mejora de UX, Lenguaje Claro y Paleta Pastel)
- **Solicitud del estudiante:** El estudiante señaló que las etiquetas técnicas en las alertas críticas (*dependencia circular*, *dependencia inexistente*, *sin stock/inválido*) no resultaban claras para un usuario nuevo, y pidió cambiar la paleta a tonos pastel cálidos de cafetería con una tipografía más amigable y legible.
- **Resultado:** Se integró la fuente `Plus Jakarta Sans`, se suavizó la paleta a tonos pastel cálidos (`#FDF8F2`, `#5C3D2E`, rosa/durazno/ámbar pastel) y se reescribieron las 3 tarjetas de alertas críticas en lenguaje cotidiano con subtítulos explicativos y tooltips de impacto.

### Interacción 20 (Legibilidad de Alertas para Usuarios Nuevos)
- **Solicitud del estudiante:** El estudiante observó que mostrar solo códigos (`INS-004`, `BEB-003`) en las alertas urgentes dificulta la comprensión para un trabajador nuevo que no memoriza IDs.
- **Resultado:** Se actualizaron los chips de las 3 tarjetas de problemas urgentes para priorizar el nombre humano del producto seguido de su estado o referencia faltante en texto claro.

---

## Verificación mediante Casos de Prueba (`tests/inventory.test.ts`)
Se ejecutó `npm test` (7/7 pruebas aprobadas) validando:
1. Carga íntegra de los 24 artículos del JSON.
2. Clasificación estricta de disponibilidad (`INS-001` disponible, `INS-002` stock bajo, `INS-004` sin stock, `INS-006` inválido, `INS-007` stock mínimo asumido en `1`).
3. Costo acumulado recursivo en kits válidos (`KIT-001` = `\$27.280`).
4. Detección de dependencia inexistente y propagación de bloqueo (`BEB-003` → `INS-999`, propagado a `KIT-003`).
5. Detección de dependencia circular sin bucle infinito (`KIT-004` ↔ `KIT-005`).
6. Impacto transitivo en cadena (`INS-004` → `PAS-002` → `KIT-002`).
7. Evaluación de dependencias y costo base + insumos en `KIT-006` (`\$2.053.000`).

## Justificación de Decisiones Técnicas
- **Astro + Tailwind CSS v4.3 (`@tailwindcss/vite`):** Cumple el stack exigido con compilación rápida (`~1.2s`) y cero dependencias innecesarias.
- **Lógica desacoplada en `src/lib/inventory.ts`:** Permite probar todas las reglas de negocio con `node --test` de forma independiente de la interfaz.
- **Protección contra ciclos con seguimiento de ruta (`nuevaRuta.includes()`):** Evita `Maximum call stack size exceeded` y entrega la ruta exacta del ciclo al usuario.
- **Grafo inverso + BFS para impacto en cadena:** Permite saber en tiempo real qué combos se bloquean cuando falta un insumo base.
- **UX accesible en PC y móvil:** Paleta pastel cálida de cafetería, tipografía `Plus Jakarta Sans`, nombres humanos en alertas críticas y tooltips adaptados a `pointerType === 'mouse'` vs. táctil.

### Interacción 21 (Lenguaje Natural en Dependencias Inexistentes)
- **Solicitud del estudiante:** El estudiante pidió reemplazar los mensajes tipo `falta código INS-999` por lenguaje natural humano indicando qué ingrediente falta (ej. *Polvo de Té Matcha*).
- **Resultado:** Se añadió el campo opcional `nombreReferencia` en dependencias y `dependenciasFaltantesLabels` en `src/lib/inventory.ts`, mostrando en alertas y drawer *"le falta Polvo de Té Matcha (no registrado)"* con respaldo legible si el insumo no tiene nombre declarado.

### Interacción 22 (Panel de Posibles Soluciones en Detalle)
- **Solicitud del estudiante:** El estudiante pidió que el panel lateral de detalle explique claramente qué falla o falta en lenguaje humano e incorpore una sección de **Posibles soluciones** para guiar al usuario paso a paso sin tener que revisar todos los artículos uno por uno.
- **Resultado:** Se agregó `solucionesSugeridas` en `src/lib/inventory.ts` (generadas dinámicamente según ciclos, insumos faltantes, stock bajo/agotado, datos inválidos o registros incompletos) y se renderizó la sección **Posibles soluciones** junto con mensajes de alerta en nombres humanos dentro del drawer en `src/pages/index.astro`.

### Interacción 23 (Iconografía SVG Redondeada y por Categoría)
- **Solicitud del estudiante:** El estudiante solicitó suavizar y redondear los SVGs de la página e incorporar iconos SVG específicos para cada categoría en la tabla y tarjetas.
- **Resultado:** Se aplicó `stroke-linecap="round"` y `stroke-linejoin="round"` a los iconos KPI y se agregaron iconos SVG temáticos para `Insumos`, `Bebidas`, `Pastelería`, `Empaques` y `Kits y Combos` en tabla (PC y móvil) y tarjetas.

### Interacción 24 (Despliegue en GitHub Pages)
- **Solicitud del estudiante:** El estudiante solicitó publicar el proyecto en GitHub Pages para que la consola pueda visualizarse directamente en línea.
- **Resultado:** Se configuró `site` y `base` en `astro.config.mjs`, se creó `.github/workflows/deploy.yml` para despliegue automático con GitHub Actions y se agregó el enlace en vivo al `README.md`.
