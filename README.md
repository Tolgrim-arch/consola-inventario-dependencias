# Consola Inteligente de Inventario y Dependencias

Aplicación web administrativa desarrollada con **Astro** y **Tailwind CSS v4.3** para analizar el inventario de una **Cafetería & Pastelería** (24 artículos en CLP), detectar anomalías críticas y evaluar el impacto en cadena de insumos sobre kits y combos.

**Demo en vivo (GitHub Pages):**

[![Ver Consola en Vivo](https://img.shields.io/badge/Ver_Consola_en_Vivo-Abrir_P%C3%A1gina_Web-5C3D2E?style=for-the-badge&logo=astro&logoColor=white)](https://tolgrim-arch.github.io/consola-inventario-dependencias/)

## Requisitos
- Node.js 22+
- npm

## Instalación y ejecución
```bash
npm install
npm run dev
```
Abrir `http://localhost:4321/` en el navegador.

## Pruebas y compilación
```bash
# Ejecutar pruebas unitarias de la lógica de negocio (7 casos)
npm test

# Compilar versión de producción
npm run build
```

## Reglas de negocio implementadas (`src/lib/inventory.ts`)
1. **Disponibilidad estricta:**
   - `stockDisponible < 0` o nulo → **Inválido**
   - `stockDisponible === 0` → **Sin stock**
   - `stockDisponible < stockMinimo` → **Stock bajo**
   - `stockDisponible >= stockMinimo` → **Disponible**
   - Si falta `stockMinimo` en un registro incompleto, se asume `1` y se emite alerta de registro incompleto.
2. **Costo acumulado recursivo en kits:**
   - Suma recursiva de `(costo del insumo × cantidad)` más el costo base opcional del kit.
   - Protegido contra dependencias inexistentes y dependencias circulares (DFS con seguimiento de ruta); cuando ocurre una falla, marca el costo como **Incompleto/Parcial**.
3. **Propagación de bloqueo e impacto transitivo (en cadena):**
   - Si un insumo está sin stock, inválido, inexistente o en ciclo, todos los kits que dependen de él (directa o indirectamente) pasan a estado **Bloqueado**.
   - Un grafo inverso con búsqueda en anchura (BFS) muestra exactamente qué artículos y combos se ven afectados si falla un insumo.

## Estructura del proyecto
- `src/data/inventory.json` — Fuente de datos con 24 artículos en CLP incluyendo los 8 casos problemáticos obligatorios.
- `src/lib/inventory.ts` — Motor puro de análisis, costos recursivos, detección de ciclos e impacto en cadena.
- `src/components/Tooltip.astro` — Tooltips descriptivos (hover en escritorio y botón `ⓘ` táctil en móvil).
- `src/pages/index.astro` — Consola web con KPIs, problemas urgentes, filtros combinables, vista Tabla/Tarjetas y drawer de detalle.
- `tests/inventory.test.ts` — Suite de verificación de reglas de negocio.
- `BITACORA-IA.md` — Registro cronológico de prompts, auditorías y correcciones.
