// Lectura y escritura de precios en formato argentino.
// Este archivo no importa nada a propósito: así se puede testear con Node solo.

/** Tope de la columna numeric(12, 2) de la base */
const MAX_PRICE = 9_999_999_999.99;

/** Un precio más viejo que esto se muestra como "puede haber cambiado" */
export const STALE_AFTER_DAYS = 15;

/**
 * Convierte lo que escribió el comerciante en un número, o null si no se
 * entiende. En Argentina el punto separa miles y la coma decimales:
 *   "1500" → 1500 · "1.500" → 1500 · "1.500,50" → 1500.5 · "$ 850" → 850
 * También acepta "1500.50" (teclados numéricos que solo ofrecen punto) y
 * "1,500" (miles al estilo inglés): con tres cifras detrás nunca son centavos.
 */
export function parsePrice(input: string): number | null {
  const text = input.replace(/[\s$]/g, '');

  let normalized: string;
  if (/^\d+$/.test(text)) {
    normalized = text;
  } else if (/^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(text)) {
    normalized = text.replace(/\./g, '').replace(',', '.');
  } else if (/^[1-9]\d{0,2}(,\d{3})+(\.\d{1,2})?$/.test(text)) {
    normalized = text.replace(/,/g, '');
  } else if (/^\d+[.,]\d{1,2}$/.test(text)) {
    normalized = text.replace(',', '.');
  } else {
    return null;
  }

  const value = Number(normalized);
  return value > 0 && value <= MAX_PRICE ? value : null;
}

/** 1500 → "$1.500" · 1500.5 → "$1.500,50" */
export function formatPrice(value: number): string {
  const [whole, cents] = value.toFixed(2).split('.');
  const withDots = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return cents === '00' ? `$${withDots}` : `$${withDots},${cents}`;
}

/** El mismo precio en un formato que parsePrice vuelve a leer igual */
export function priceToInput(value: number): string {
  return formatPrice(value).slice(1);
}

/** "el kilo" → "por kilo" */
export function perUnit(unit: string): string {
  return unit.replace(/^(el|la)\s+/i, 'por ');
}

/**
 * El precio más bajo de cada unidad, solo donde hay al menos dos para comparar.
 * No tiene sentido decir que $900 "la unidad" le gana a $1.500 "el kilo".
 */
export function lowestPriceByUnit(items: { price: number; unit: string }[]): Map<string, number> {
  const groups = new Map<string, number[]>();
  for (const item of items) {
    groups.set(item.unit, [...(groups.get(item.unit) ?? []), item.price]);
  }
  const lowest = new Map<string, number>();
  for (const [unit, prices] of groups) {
    if (prices.length > 1) lowest.set(unit, Math.min(...prices));
  }
  return lowest;
}

export function isStale(updatedAt: string, now: number = Date.now()): boolean {
  return now - new Date(updatedAt).getTime() > STALE_AFTER_DAYS * 24 * 60 * 60 * 1000;
}
