// Comparación de texto para el buscador.
// Este archivo no importa nada a propósito: así se puede testear con Node solo.

/** Minúsculas, sin tildes y sin espacios de más: " Café  Molido" → "cafe molido" */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function words(text: string): string[] {
  return normalizeText(text).split(/[^a-z0-9]+/).filter(Boolean);
}

/** Raíz aproximada para que "bananas" encuentre "banana" y "panes", "pan" */
function stem(word: string): string {
  if (word.length >= 5 && word.endsWith('es')) return word.slice(0, -2);
  if (word.length >= 4 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

/**
 * true si cada palabra buscada es el comienzo de alguna palabra del producto,
 * en cualquier orden. Se compara desde el comienzo para que "pan" encuentre
 * "pan lactal" pero no "empanadas".
 */
export function matchesSearch(productName: string, term: string): boolean {
  const wanted = words(term);
  if (wanted.length === 0) return false;
  const available = words(productName);
  return wanted.every((w) => available.some((a) => a.startsWith(stem(w))));
}
