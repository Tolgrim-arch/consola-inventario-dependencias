export interface DependenciaRaw {
  articuloId: string;
  nombreReferencia?: string;
  cantidad: number;
}

export interface ArticuloRaw {
  id: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  tipo: 'individual' | 'kit';
  costoUnitario?: number | null;
  stockDisponible?: number | null;
  stockMinimo?: number | null;
  estadoDeclarado?: string;
  dependencias?: DependenciaRaw[];
  compatibilidades?: string[];
}

export interface InventarioRaw {
  moneda: string;
  actualizadoEn: string;
  articulos: ArticuloRaw[];
}

export type EstadoStock = 'disponible' | 'stock_bajo' | 'sin_stock' | 'invalido';
export type EstadoOperativo = EstadoStock | 'bloqueado';

export interface Alerta {
  tipo:
    | 'sin_stock'
    | 'stock_bajo'
    | 'dato_invalido'
    | 'registro_incompleto'
    | 'dependencia_faltante'
    | 'dependencia_circular'
    | 'bloqueado_por_insumo'
    | 'estado_inconsistente';
  severidad: 'critica' | 'advertencia' | 'info';
  mensaje: string;
}

export interface ArticuloAnalizado {
  raw: ArticuloRaw;
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  tipo: 'individual' | 'kit';
  stockDisponible: number | null;
  stockMinimo: number;
  stockMinimoAsumido: boolean;
  estadoStock: EstadoStock;
  estadoOperativo: EstadoOperativo;
  costoUnitario: number | null;
  costoTotal: number;
  costoIncompleto: boolean;
  dependencias: DependenciaRaw[];
  dependenciasFaltantes: string[];
  dependenciasFaltantesLabels: string[];
  tieneCiclo: boolean;
  rutaCiclo: string[];
  compatibilidades: string[];
  afectadosDirectos: string[];
  afectadosTransitivos: string[];
  alertas: Alerta[];
  solucionesSugeridas: string[];
  registroIncompleto: boolean;
}

export interface ResumenInventario {
  moneda: string;
  actualizadoEn: string;
  totalArticulos: number;
  disponibles: number;
  stockBajo: number;
  sinStock: number;
  invalidos: number;
  bloqueados: number;
  conCiclos: number;
  conDependenciasFaltantes: number;
  registrosIncompletos: number;
  valorTotalInventario: number;
  articulos: ArticuloAnalizado[];
}

function esNumeroValido(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

function calcularEstadoStock(stock: number | null, minimo: number): EstadoStock {
  if (!esNumeroValido(stock) || stock < 0) return 'invalido';
  if (stock === 0) return 'sin_stock';
  if (stock < minimo) return 'stock_bajo';
  return 'disponible';
}

export function analizarInventario(data: InventarioRaw): ResumenInventario {
  const mapa = new Map<string, ArticuloRaw>();
  for (const art of data.articulos) {
    mapa.set(art.id, art);
  }

  // Mapa de nombres de referencia declarados en dependencias (para insumos inexistentes)
  const nombresReferencia = new Map<string, string>();
  for (const art of data.articulos) {
    for (const dep of art.dependencias ?? []) {
      if (dep.nombreReferencia) nombresReferencia.set(dep.articuloId, dep.nombreReferencia);
    }
  }

  // Grafo inverso: insumoId -> lista de IDs que dependen directamente de él
  const dependientesDirectos = new Map<string, Set<string>>();
  for (const art of data.articulos) {
    for (const dep of art.dependencias ?? []) {
      if (!dependientesDirectos.has(dep.articuloId)) {
        dependientesDirectos.set(dep.articuloId, new Set());
      }
      dependientesDirectos.get(dep.articuloId)!.add(art.id);
    }
  }

  // Calcula impacto transitivo (en cadena) con protección contra ciclos
  function obtenerAfectadosTransitivos(origenId: string): string[] {
    const visitados = new Set<string>();
    const cola = [...(dependientesDirectos.get(origenId) ?? [])];
    while (cola.length > 0) {
      const actual = cola.shift()!;
      if (actual === origenId || visitados.has(actual)) continue;
      visitados.add(actual);
      for (const siguiente of dependientesDirectos.get(actual) ?? []) {
        if (!visitados.has(siguiente)) cola.push(siguiente);
      }
    }
    return [...visitados];
  }

  // Cálculo recursivo de costo, ciclos y dependencias faltantes
  interface EvalDeps {
    costo: number;
    costoIncompleto: boolean;
    faltantes: Set<string>;
    tieneCiclo: boolean;
    rutaCiclo: string[];
    insumoBloqueante: boolean;
  }

  function evaluarArticulo(id: string, rutaActual: string[]): EvalDeps {
    const art = mapa.get(id);
    if (!art) {
      return {
        costo: 0,
        costoIncompleto: true,
        faltantes: new Set([id]),
        tieneCiclo: false,
        rutaCiclo: [],
        insumoBloqueante: true,
      };
    }

    const stockMin = esNumeroValido(art.stockMinimo) && art.stockMinimo > 0 ? art.stockMinimo : 1;
    const estadoProp = calcularEstadoStock(art.stockDisponible ?? null, stockMin);
    const deps = art.dependencias ?? [];

    // Artículo sin dependencias: usa su costoUnitario
    if (deps.length === 0) {
      const costoValido = esNumeroValido(art.costoUnitario) && art.costoUnitario >= 0;
      return {
        costo: costoValido ? art.costoUnitario! : 0,
        costoIncompleto: !costoValido,
        faltantes: new Set(),
        tieneCiclo: false,
        rutaCiclo: [],
        insumoBloqueante: estadoProp === 'sin_stock' || estadoProp === 'invalido',
      };
    }

    // Kit o compuesto: suma recursiva de insumos + costo base opcional (>= 0)
    let costoParcial = esNumeroValido(art.costoUnitario) && art.costoUnitario > 0 ? art.costoUnitario : 0;
    let costoIncompleto = false;
    const faltantes = new Set<string>();
    let tieneCiclo = false;
    let rutaCiclo: string[] = [];
    let insumoBloqueante = estadoProp === 'sin_stock' || estadoProp === 'invalido';

    const nuevaRuta = [...rutaActual, id];

    for (const dep of deps) {
      const cantValida = esNumeroValido(dep.cantidad) && dep.cantidad > 0;
      if (!cantValida) {
        costoIncompleto = true;
        insumoBloqueante = true;
        continue;
      }

      if (nuevaRuta.includes(dep.articuloId)) {
        tieneCiclo = true;
        costoIncompleto = true;
        insumoBloqueante = true;
        const idx = nuevaRuta.indexOf(dep.articuloId);
        rutaCiclo = [...nuevaRuta.slice(idx), dep.articuloId];
        continue;
      }

      const sub = evaluarArticulo(dep.articuloId, nuevaRuta);
      costoParcial += sub.costo * dep.cantidad;
      if (sub.costoIncompleto) costoIncompleto = true;
      for (const f of sub.faltantes) faltantes.add(f);
      if (sub.tieneCiclo) {
        tieneCiclo = true;
        if (rutaCiclo.length === 0) rutaCiclo = sub.rutaCiclo;
      }
      if (sub.insumoBloqueante) insumoBloqueante = true;
    }

    return {
      costo: costoParcial,
      costoIncompleto,
      faltantes,
      tieneCiclo,
      rutaCiclo,
      insumoBloqueante,
    };
  }

  const articulosAnalizados: ArticuloAnalizado[] = data.articulos.map((art) => {
    const stockMinimoAsumido = !esNumeroValido(art.stockMinimo) || art.stockMinimo <= 0;
    const stockMinimo = stockMinimoAsumido ? 1 : art.stockMinimo!;
    const stockDisponible = esNumeroValido(art.stockDisponible) ? art.stockDisponible : null;
    const estadoStock = calcularEstadoStock(stockDisponible, stockMinimo);

    const evalRes = evaluarArticulo(art.id, []);
    const deps = art.dependencias ?? [];
    const alertas: Alerta[] = [];

    // Detección de registro incompleto
    const faltaDescripcion = !art.descripcion || art.descripcion.trim() === '';
    const registroIncompleto = faltaDescripcion || stockMinimoAsumido || !art.estadoDeclarado;

    if (estadoStock === 'invalido') {
      alertas.push({
        tipo: 'dato_invalido',
        severidad: 'critica',
        mensaje: `Stock inválido (${art.stockDisponible ?? 'nulo'}).`,
      });
    } else if (estadoStock === 'sin_stock') {
      alertas.push({
        tipo: 'sin_stock',
        severidad: 'critica',
        mensaje: 'Artículo sin stock disponible.',
      });
    } else if (estadoStock === 'stock_bajo') {
      alertas.push({
        tipo: 'stock_bajo',
        severidad: 'advertencia',
        mensaje: `Stock bajo (${stockDisponible} < mínimo ${stockMinimo}).`,
      });
    }

    if (art.tipo === 'individual' && (!esNumeroValido(art.costoUnitario) || art.costoUnitario < 0)) {
      alertas.push({
        tipo: 'dato_invalido',
        severidad: 'critica',
        mensaje: `Costo unitario inválido (${art.costoUnitario ?? 'nulo'}).`,
      });
    }

    const faltantesIds = [...evalRes.faltantes];
    const faltantesLabels = faltantesIds.map((fid) =>
      nombresReferencia.has(fid) ? `${nombresReferencia.get(fid)} (no registrado)` : `insumo sin registrar (${fid})`
    );

    if (faltantesIds.length > 0) {
      alertas.push({
        tipo: 'dependencia_faltante',
        severidad: 'critica',
        mensaje: `Le falta ${faltantesLabels.join(', ')}.`,
      });
    }

    if (evalRes.tieneCiclo) {
      const rutaNombres = evalRes.rutaCiclo.map((cid) => mapa.get(cid)?.nombre || cid);
      alertas.push({
        tipo: 'dependencia_circular',
        severidad: 'critica',
        mensaje: `Bucle entre combos: ${rutaNombres.join(' → ')}.`,
      });
    }

    // Propagación de bloqueo para kits/compuestos
    let estadoOperativo: EstadoOperativo = estadoStock;
    const bloqueadoPorInsumo =
      deps.length > 0 &&
      (evalRes.insumoBloqueante || evalRes.faltantes.size > 0 || evalRes.tieneCiclo);

    if (bloqueadoPorInsumo && estadoStock !== 'invalido' && estadoStock !== 'sin_stock') {
      estadoOperativo = 'bloqueado';
      alertas.push({
        tipo: 'bloqueado_por_insumo',
        severidad: 'critica',
        mensaje: 'Afectado/Bloqueado por falla o falta de stock en sus insumos.',
      });
    }

    if (registroIncompleto) {
      alertas.push({
        tipo: 'registro_incompleto',
        severidad: 'info',
        mensaje: stockMinimoAsumido
          ? 'Registro incompleto (stock mínimo asumido en 1).'
          : 'Registro con campos opcionales ausentes.',
      });
    }

    if (art.estadoDeclarado && art.estadoDeclarado !== estadoStock) {
      alertas.push({
        tipo: 'estado_inconsistente',
        severidad: 'advertencia',
        mensaje: `Estado declarado ("${art.estadoDeclarado}") contradice el calculado ("${estadoStock}").`,
      });
    }

    const afectadosDirectos = [...(dependientesDirectos.get(art.id) ?? [])];
    const afectadosTransitivos = obtenerAfectadosTransitivos(art.id);

    // Generar posibles soluciones accionables en lenguaje humano
    const solucionesSugeridas: string[] = [];
    if (evalRes.tieneCiclo) {
      const rutaNombres = evalRes.rutaCiclo.map((cid) => mapa.get(cid)?.nombre || cid);
      solucionesSugeridas.push(
        `Romper el bucle eliminando la referencia cruzada entre ${rutaNombres[0]} y ${rutaNombres[1] || rutaNombres[0]} en la receta del combo.`
      );
    }
    if (faltantesLabels.length > 0) {
      solucionesSugeridas.push(
        `Registrar en el catálogo ${faltantesLabels.join(', ')} o reemplazarlo por un insumo existente.`
      );
    }
    if (estadoStock === 'invalido') {
      solucionesSugeridas.push(
        `Corregir el stock de "${art.nombre}" en el sistema (no puede ser negativo ni vacío).`
      );
    } else if (estadoStock === 'sin_stock') {
      solucionesSugeridas.push(
        afectadosTransitivos.length > 0
          ? `Reponer "${art.nombre}" con prioridad: desbloqueará ${afectadosTransitivos.length} producto(s)/combo(s) afectados.`
          : `Reponer stock de "${art.nombre}" para volver a habilitar su venta.`
      );
    } else if (estadoStock === 'stock_bajo') {
      solucionesSugeridas.push(
        `Emitir orden de compra para llevar "${art.nombre}" por encima de su mínimo (${stockMinimo} unidades).`
      );
    }
    if (art.tipo === 'individual' && (!esNumeroValido(art.costoUnitario) || art.costoUnitario < 0)) {
      solucionesSugeridas.push(`Ingresar un costo unitario válido (en CLP) para "${art.nombre}".`);
    }
    if (bloqueadoPorInsumo && !evalRes.tieneCiclo && faltantesLabels.length === 0) {
      solucionesSugeridas.push(
        `Revisar y reponer los insumos agotados o con error listados abajo para reactivar "${art.nombre}".`
      );
    }
    if (registroIncompleto) {
      solucionesSugeridas.push(
        `Completar los datos faltantes de la ficha (descripción y/o stock mínimo recomendado).`
      );
    }
    if (art.estadoDeclarado && art.estadoDeclarado !== estadoStock) {
      solucionesSugeridas.push(
        `Sincronizar el estado manual ("${art.estadoDeclarado}") con el estado real calculado ("${estadoStock}").`
      );
    }

    return {
      raw: art,
      id: art.id,
      nombre: art.nombre,
      descripcion: art.descripcion?.trim() || 'Sin descripción registrada.',
      categoria: art.categoria,
      tipo: art.tipo,
      stockDisponible,
      stockMinimo,
      stockMinimoAsumido,
      estadoStock,
      estadoOperativo,
      costoUnitario: esNumeroValido(art.costoUnitario) ? art.costoUnitario : null,
      costoTotal: evalRes.costo,
      costoIncompleto: evalRes.costoIncompleto,
      dependencias: deps,
      dependenciasFaltantes: faltantesIds,
      dependenciasFaltantesLabels: faltantesLabels,
      tieneCiclo: evalRes.tieneCiclo,
      rutaCiclo: evalRes.rutaCiclo,
      compatibilidades: art.compatibilidades ?? [],
      afectadosDirectos,
      afectadosTransitivos,
      alertas,
      solucionesSugeridas,
      registroIncompleto,
    };
  });

  const valorTotalInventario = articulosAnalizados.reduce((acc, a) => {
    if (a.stockDisponible && a.stockDisponible > 0 && !a.costoIncompleto) {
      return acc + a.costoTotal * a.stockDisponible;
    }
    return acc;
  }, 0);

  return {
    moneda: data.moneda,
    actualizadoEn: data.actualizadoEn,
    totalArticulos: articulosAnalizados.length,
    disponibles: articulosAnalizados.filter((a) => a.estadoOperativo === 'disponible').length,
    stockBajo: articulosAnalizados.filter((a) => a.estadoOperativo === 'stock_bajo').length,
    sinStock: articulosAnalizados.filter((a) => a.estadoOperativo === 'sin_stock').length,
    invalidos: articulosAnalizados.filter((a) => a.estadoOperativo === 'invalido').length,
    bloqueados: articulosAnalizados.filter((a) => a.estadoOperativo === 'bloqueado').length,
    conCiclos: articulosAnalizados.filter((a) => a.tieneCiclo).length,
    conDependenciasFaltantes: articulosAnalizados.filter((a) => a.dependenciasFaltantes.length > 0).length,
    registrosIncompletos: articulosAnalizados.filter((a) => a.registroIncompleto).length,
    valorTotalInventario,
    articulos: articulosAnalizados,
  };
}
