export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(dateISO: string, days: number): string {
  const date = new Date(`${dateISO}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function isToday(dateISO: string): boolean {
  return dateISO === todayISO();
}

export function isPast(dateISO: string): boolean {
  return dateISO < todayISO();
}

export function isDue(dateISO: string): boolean {
  return dateISO <= todayISO();
}

export function formatDate(dateISO: string): string {
  const date = new Date(`${dateISO}T00:00:00`);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  });
}

export function lastSevenDays(): string[] {
  const today = todayISO();
  return Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
}

export function nowISO(): string {
  return new Date().toISOString();
}
