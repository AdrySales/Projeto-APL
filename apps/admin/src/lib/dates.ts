/** Datas: a API trabalha com ISO; o formulário usa "AAAA-MM-DD" (fuso de Brasília). */

const TZ = 'America/Recife';

/** ISO → "AAAA-MM-DD" no fuso de Brasília. */
export function isoToDateInput(value: string | Date | null | undefined): string {
  if (!value) return todayInput();
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return todayInput();
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

export function todayInput(): string {
  return isoToDateInput(new Date());
}

/** "AAAA-MM-DD" → ISO ao meio-dia de Brasília (evita "voltar um dia" por causa do fuso). */
export function dateInputToIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  const s = String(value ?? '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(`${s}T12:00:00-03:00`).toISOString();
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

/** Data e hora curtas: "05/12/2026 14:30". */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(d);
}

/** Data curta: "05/12/2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, dateStyle: 'short' }).format(d);
}
