import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { analizarInventario, type InventarioRaw } from '../src/lib/inventory.ts';

const raw: InventarioRaw = JSON.parse(
  readFileSync(new URL('../src/data/inventory.json', import.meta.url), 'utf8')
);
const resumen = analizarInventario(raw);
const porId = new Map(resumen.articulos.map((a) => [a.id, a]));

describe('Motor de análisis de inventario (Etapa 3)', () => {
  it('procesa los 24 artículos del JSON', () => {
    assert.equal(resumen.totalArticulos, 24);
  });

  it('clasifica disponibilidad estricta y stock mínimo asumido', () => {
    assert.equal(porId.get('INS-001')?.estadoOperativo, 'disponible');
    assert.equal(porId.get('INS-002')?.estadoOperativo, 'stock_bajo');
    assert.equal(porId.get('INS-004')?.estadoOperativo, 'sin_stock');
    assert.equal(porId.get('INS-006')?.estadoOperativo, 'invalido');
    assert.equal(porId.get('INS-007')?.stockMinimo, 1);
    assert.equal(porId.get('INS-007')?.stockMinimoAsumido, true);
  });

  it('calcula costo acumulado recursivo en kits válidos (KIT-001)', () => {
    // BEB-001 = INS-001 (18500) + EMP-001 (180) = 18680
    // PAS-001 = INS-003 (1600) + INS-005 (6900) = 8500
    // KIT-001 = BEB-001 (18680) + PAS-001 (8500) + 2*EMP-002 (100) = 27280
    assert.equal(porId.get('BEB-001')?.costoTotal, 18680);
    assert.equal(porId.get('PAS-001')?.costoTotal, 8500);
    assert.equal(porId.get('KIT-001')?.costoTotal, 27280);
    assert.equal(porId.get('KIT-001')?.costoIncompleto, false);
  });

  it('detecta dependencia inexistente y propaga bloqueo (BEB-003 -> KIT-003)', () => {
    const beb3 = porId.get('BEB-003')!;
    const kit3 = porId.get('KIT-003')!;
    assert.deepEqual(beb3.dependenciasFaltantes, ['INS-999']);
    assert.equal(beb3.costoIncompleto, true);
    assert.equal(beb3.estadoOperativo, 'bloqueado');
    assert.equal(kit3.estadoOperativo, 'bloqueado');
    assert.deepEqual(kit3.dependenciasFaltantes, ['INS-999']);
  });

  it('detecta dependencia circular sin colgarse (KIT-004 <-> KIT-005)', () => {
    const kit4 = porId.get('KIT-004')!;
    const kit5 = porId.get('KIT-005')!;
    assert.equal(kit4.tieneCiclo, true);
    assert.equal(kit5.tieneCiclo, true);
    assert.equal(kit4.costoIncompleto, true);
    assert.equal(kit4.estadoOperativo, 'bloqueado');
  });

  it('calcula impacto transitivo en cadena (INS-004 -> PAS-002 -> KIT-002)', () => {
    const ins4 = porId.get('INS-004')!;
    assert.ok(ins4.afectadosDirectos.includes('PAS-002'));
    assert.ok(ins4.afectadosDirectos.includes('PAS-003'));
    assert.ok(ins4.afectadosTransitivos.includes('KIT-002'));
    assert.equal(porId.get('KIT-002')?.estadoOperativo, 'bloqueado');
  });

  it('evalúa dependencias y costo base+insumos en KIT-006', () => {
    const kit6 = porId.get('KIT-006')!;
    // 1850000 + 10*18500 (185000) + 100*180 (18000) = 2053000
    assert.equal(kit6.costoTotal, 2053000);
    assert.equal(kit6.costoIncompleto, false);
    assert.equal(kit6.estadoOperativo, 'disponible');
  });
});
