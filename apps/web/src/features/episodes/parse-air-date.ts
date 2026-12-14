export function parseAirDate(raw: string): Date | null {
  const local = new Date(raw);

  if (Number.isNaN(local.getTime())) {
    return null;
  }

  return new Date(Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()));
}
