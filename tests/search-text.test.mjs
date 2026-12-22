import assert from 'node:assert/strict';
import { test } from 'node:test';

import { matchesSearch, normalizeText } from '../lib/search-text.ts';

test('normalizeText saca tildes, mayúsculas y espacios de más', () => {
  assert.equal(normalizeText('  Café   Molido '), 'cafe molido');
});

test('encuentra sin importar tildes, plurales ni orden', () => {
  assert.ok(matchesSearch('café molido', 'cafe'));
  assert.ok(matchesSearch('banana', 'bananas'));
  assert.ok(matchesSearch('pan', 'panes'));
  assert.ok(matchesSearch('tomate perita', 'tomates'));
  assert.ok(matchesSearch('queso punta de agua', 'agua queso'));
  assert.ok(matchesSearch('coca-cola', 'cola'));
  assert.ok(matchesSearch('ñoquis', 'ñoqui'));
});

test('no trae productos que solo contienen las letras', () => {
  assert.equal(matchesSearch('empanadas', 'pan'), false);
  assert.equal(matchesSearch('banana', 'manzana'), false);
  assert.equal(matchesSearch('leche', 'leche descremada'), false);
});

test('una búsqueda vacía no trae nada', () => {
  assert.equal(matchesSearch('pan', '  '), false);
});
