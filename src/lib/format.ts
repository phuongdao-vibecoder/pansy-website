/** Date as shown on Pansy cards: day-month-year without leading zeros ("23-8-2022"), Vietnam time. */
export function formatCardDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", day: "numeric", month: "numeric", year: "numeric" }).formatToParts(d);
  // Number() drops the leading zero that en-GB adds ("08" → "8").
  const get = (t: string) => String(Number(parts.find((p) => p.type === t)?.value ?? ""));
  return `${get("day")}-${get("month")}-${get("year")}`;
}
