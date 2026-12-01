# AGENTS.md — Rúbrica y Reglas de Trabajo (Ejercicio 2)

## Regla de Oro de Colaboración
- **DEJAR PARTICIPAR AL ESTUDIANTE SIEMPRE:** No planificar, diseñar ni decidir estructuras completas en solitario. Antes de proponer un esquema o arquitectura cerrada, consultar al estudiante para que él tome las decisiones.
- **NO avanzar de etapa sin aprobación explícita del estudiante.**
- **NO generar código ni datos de golpe** antes de que el estudiante defina sus reglas y redacte su prompt para la etapa actual.
- En cada etapa: esperar el input/prompt del estudiante, cuestionar o ejecutar únicamente lo pedido, validar con casos concretos y registrar el proceso para `BITACORA-IA.md`.

---

## Proyecto: Consola Inteligente de Inventario y Dependencias
- **Stack obligatorio:** Astro + Tailwind CSS v4.3 + fuente de datos JSON (mínimo 20 artículos).
- **Hora límite de entrega:** 16:25 (Repositorio público en GitHub + URL en planilla Excel).

---

## Requerimientos Funcionales
1. **Modelado de información (JSON >= 20 artículos):**
   - Individuales y compuestos (kits/paquetes, insumos, dependencias, compatibilidades).
   - Campos: `id`, nombre, descripción, categoría, precio/costo unitario, stock disponible, stock mínimo, estado de disponibilidad, dependencias/insumos, relaciones con kits.
   - Debe admitir registros incompletos y relaciones inconsistentes.
   - Casos problemáticos obligatorios: sin stock, cantidades negativas/inválidas, dependencias inexistentes, dependencias circulares, kits con insumos faltantes, costos extremos, descripciones extensas, campos opcionales ausentes.

2. **Consola de consulta:**
   - Listar los >= 20 artículos.
   - Buscar por nombre o ID.
   - Filtros combinables: categoría + disponibilidad.
   - Ordenamiento: nombre, costo, cantidad disponible.
   - Alternar vista Tabla / Tarjetas manteniendo estado coherente.
   - Detalle de cada artículo.

3. **Análisis de inventario (Reglas de negocio documentadas):**
   - Stock inferior al mínimo.
   - Artículos sin disponibilidad.
   - Costo individual y costo acumulado real de kits/paquetes (considerando relaciones, no suma plana).
   - Dependencias faltantes.
   - Dependencias circulares.
   - Análisis de impacto: qué otros artículos/kits se ven afectados si falta un insumo.

4. **Experiencia visual:**
   - Indicadores generales (KPIs) y alertas visuales críticas.
   - Tabla técnica y vista tarjetas.
   - Visualización clara de relaciones/dependencias.
   - Responsive, manejo de textos largos, estados vacíos y registros incompletos.

5. **Prueba de exigencia (mitad del examen):**
   - El docente agregará 2 artículos especiales (ej. dependencia inexistente, ciclo en kit).
   - Adaptar sin romper nada y documentar el nuevo prompt en `BITACORA-IA.md`.

---

## Etapas Obligatorias (Orden Estricto)
- **Etapa 1 — Definición de reglas:** El estudiante define sus reglas (disponibilidad, escasez, costos acumulados, dependencias/ciclos). La IA revisa y cuestiona. *(Sin código)*.
- **Etapa 2 — Modelado y generación de datos:** Definir esquema JSON y generar >= 20 artículos con todos los casos borde.
- **Etapa 3 — Lógica de negocio:** Implementar cálculos, detección de alertas, ciclos e impacto. Verificar con ejemplos concretos.
- **Etapa 4 — Interfaz (Astro + Tailwind v4.3):** Consola, filtros combinables, ordenamiento, vista tabla/tarjetas y detalle.
- **Etapa 5 — Auditoría, prueba de exigencia y entrega:** Pruebas, corrección de errores de IA, adaptación a los 2 artículos del docente, `BITACORA-IA.md`, `README.md` y push a GitHub.

---

## Entregables y Evaluación
- **Entregables:** Proyecto Astro + Tailwind v4.3, JSON (>= 20 artículos), lógica de negocio, vistas tabla/tarjetas, `BITACORA-IA.md`, `README.md`, repo público en GitHub + URL en Excel.
- **Ponderación:**
  - Calidad y precisión de prompts: **20%**
  - Modelado y coherencia de datos: **15%**
  - Funcionamiento de funcionalidades: **25%**
  - Capacidad de auditoría y corrección de IA: **20%**
  - Calidad de interfaz y responsive: **10%**
  - Bitácora, GitHub y entrega: **10%**
