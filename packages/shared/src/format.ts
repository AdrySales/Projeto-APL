/** Utilitários de formatação usados pelo site e pelo configurador. */

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ESC[c]!);
}

/**
 * Converte texto simples em HTML seguro com marcação mínima:
 *   *destaque* → <em>destaque</em>
 *   quebra de linha → <br>
 */
export function inlineMarkup(text: string): string {
  return escapeHtml(text)
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/\r?\n/g, '<br>');
}

/** Divide um bloco de texto em parágrafos (separados por linha em branco). */
export function toParagraphs(text: string): string[] {
  return String(text ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\r?\n/g, ' ').trim())
    .filter(Boolean);
}

/** Iniciais para retratos provisórios: "Janilson Sales da Silva Oliveira" → "JO". */
export function initials(name: string): string {
  const words = String(name ?? '')
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(da|de|do|dos|das|y)$/i.test(w));
  if (words.length === 0) return '';
  const first = words[0]![0]!;
  const last = words.length > 1 ? words[words.length - 1]![0]! : '';
  return (first + last).toUpperCase();
}

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/** "2026-11-30" → "30 de novembro de 2026" (fuso de Brasília). */
export function formatDateLong(value: string | Date): string {
  const d = toBrazilDate(value);
  return `${d.day} de ${MONTHS[d.month]} de ${d.year}`;
}

/** "2026-11-30" → "Novembro de 2026". */
export function formatMonthYear(value: string | Date): string {
  const d = toBrazilDate(value);
  const m = MONTHS[d.month]!;
  return `${m[0]!.toUpperCase()}${m.slice(1)} de ${d.year}`;
}

function toBrazilDate(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Recife',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get('year'), month: get('month') - 1, day: get('day') };
}

/** Número com zero à esquerda: 3 → "03". */
export const pad2 = (n: number) => String(n).padStart(2, '0');
