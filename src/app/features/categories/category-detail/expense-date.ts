export function expenseDateLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(
    new Date(year, month - 1, day),
  );
}
