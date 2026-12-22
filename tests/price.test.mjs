import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  formatPrice,
  isStale,
  lowestPriceByUnit,
  parsePrice,
  perUnit,
  priceToInput,
} from '../lib/price.ts';

test('parsePrice entiende el formato argentino', () => {
  const cases = {
    '1500': 1500,
    '1.500': 1500,
    '12.500': 12500,
    '1.250.000': 1250000,
    '1.500,50': 1500.5,
    '1500,5': 1500.5,
    '1500.50': 1500.5,
    '1,500': 1500,
    '1,500.75': 1500.75,
    '$ 850': 850,
    '0,50': 0.5,
  };
  for (const [input, expected] of Object.entries(cases)) {
    assert.equal(parsePrice(input), expected, input);
  }
});

test('parsePrice rechaza lo que no se entiende', () => {
  for (const input of ['', '   ', '0', '-5', 'abc', '1500 pesos', '1.50.0', '0.500', '1..5', '99999999999']) {
    assert.equal(parsePrice(input), null, input);
  }
});

test('formatPrice muestra centavos solo si los hay', () => {
  assert.equal(formatPrice(950), '$950');
  assert.equal(formatPrice(1500), '$1.500');
  assert.equal(formatPrice(1250000), '$1.250.000');
  assert.equal(formatPrice(1500.5), '$1.500,50');
});

test('editar un precio y guardarlo sin cambios no lo altera', () => {
  for (const value of [0.5, 8, 999, 1500, 2500.75, 1250000]) {
    assert.equal(parsePrice(priceToInput(value)), value);
  }
});

test('perUnit', () => {
  assert.equal(perUnit('el kilo'), 'por kilo');
  assert.equal(perUnit('la docena'), 'por docena');
});

test('lowestPriceByUnit no mezcla unidades ni premia a un precio solo', () => {
  const lowest = lowestPriceByUnit([
    { price: 1500, unit: 'el kilo' },
    { price: 1300, unit: 'el kilo' },
    { price: 200, unit: 'la unidad' },
  ]);
  assert.equal(lowest.get('el kilo'), 1300);
  assert.equal(lowest.has('la unidad'), false);
});

test('isStale', () => {
  const now = Date.parse('2026-12-21T00:00:00Z');
  assert.equal(isStale('2026-12-10T00:00:00Z', now), false);
  assert.equal(isStale('2026-11-30T00:00:00Z', now), true);
});
