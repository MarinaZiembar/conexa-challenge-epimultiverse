export function extractIdFromUrl(url: string): number {
  const id = Number(url.split('/').filter(Boolean).at(-1));
  return Number.isInteger(id) && id > 0 ? id : NaN;
}
