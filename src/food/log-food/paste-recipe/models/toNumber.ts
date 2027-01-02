/** `thousands`: whether "1.000" is a thousand, as only a count of grams or ml would be. */
export function toNumber(text: string, thousands: boolean): number | null {
  const parts = text.trim().split(/\s+/);
  let total = 0;
  for (const part of parts) {
    const [top, bottom] = part.split('/');
    const plain =
      thousands && /^[1-9]\d{0,2}[.,]\d{3}$/.test(top)
        ? top.replace(/[.,]/, '')
        : top.replace(',', '.');
    total += bottom ? Number(top) / Number(bottom) : Number(plain);
  }
  return Number.isFinite(total) && total > 0 ? total : null;
}
