// Legacy SQLite timestamps have no zone and are UTC.
export function saleTime(value: string) {
  return Date.parse(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d(?:\.\d+)?$/.test(value)
    ? value.replace(" ", "T") + "Z" : value);
}

export function unpaidSales<T extends { sold_at: string }>(
  sales: T[], settlements: { paid_at: string; period: string }[],
) {
  let cutoff = 0;
  for (const s of settlements) {
    const time = saleTime(s.paid_at || s.period);
    if (time > cutoff) cutoff = time;
  }
  return cutoff ? sales.filter((s) => saleTime(s.sold_at) > cutoff) : sales;
}
