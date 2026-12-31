export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function getStartOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getEndOfWeek(date: Date): Date {
  return addDays(getStartOfWeek(date), 6);
}

export function getWeekDays(date: Date): Date[] {
  const start = getStartOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getMonthGridDays(year: number, month: number): Date[] {
  const firstOfMonth = new Date(year, month, 1);
  const start = getStartOfWeek(firstOfMonth);
  // Always 42 cells (6 weeks) or 35 cells if it fits
  const lastOfMonth = new Date(year, month + 1, 0);
  const end = getEndOfWeek(lastOfMonth);
  const days: Date[] = [];
  let cursor = start;
  while (cursor <= end) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const d = parseIsoDate(iso);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

export function formatDateRange(startIso: string, endIso: string): string {
  if (!startIso && !endIso) return 'Dates à définir';
  if (startIso && !endIso) return `Dès le ${formatShortDate(startIso)}`;
  if (!startIso && endIso) return `Jusqu'au ${formatShortDate(endIso)}`;
  return `${formatShortDate(startIso)} → ${formatShortDate(endIso)}`;
}

export function formatNoteTimestamp(isoTimestamp: string): string {
  const d = new Date(isoTimestamp);
  const datePart = d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
  });
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${datePart} à ${hours}h${mins}`;
}
