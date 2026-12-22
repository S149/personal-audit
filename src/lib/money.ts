/** Parses "1 234,50" or "1234.5" into kopiykas. Returns null for invalid input. */
export function parseMoney(input: string): number | null {
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(input.replace(/\s/g, ""));
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export function formatMoney(minor: number): string {
  const digits = minor % 100 === 0 ? 0 : 2;
  const value = new Intl.NumberFormat("uk-UA", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(minor / 100);
  return `${value} ₴`;
}
