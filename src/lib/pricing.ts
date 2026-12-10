import { brand, type SizeId } from "@/config/brand";

export function sizePrice(baseCents: number, size: SizeId, compareAt: number | null) {
  const found = brand.sizes.find((item) => item.id === size) ?? brand.sizes[0];
  const apply = (cents: number) => {
    if (found.multiplier === 1) return cents;
    return Math.round((cents * found.multiplier) / 100) * 100;
  };
  const priceCents = apply(baseCents);
  const compareAtCents = compareAt && compareAt > baseCents ? apply(compareAt) : null;
  return {
    priceCents,
    compareAtCents: compareAtCents && compareAtCents > priceCents ? compareAtCents : null,
  };
}

export function discountCents(subtotalCents: number, percent: number) {
  if (percent <= 0 || subtotalCents <= 0) return 0;
  return Math.min(subtotalCents, Math.round(subtotalCents * (percent / 100)));
}

export function summarise(subtotalCents: number, merchandiseDiscount: number, deliveryCents: number) {
  const discountCentsValue = Math.min(subtotalCents, merchandiseDiscount);
  const totalCents = Math.max(0, subtotalCents - discountCentsValue + deliveryCents);
  // Prices already include 10% GST, so the GST portion of a total is total / 11.
  const gstCents = Math.round(totalCents / 11);
  return {
    subtotalCents,
    discountCents: discountCentsValue,
    deliveryCents,
    totalCents,
    gstCents,
  };
}

export function resolvePromo(
  input: string,
  promo: { code: string; percent: number; active: boolean },
) {
  const code = input.trim();
  if (!code) return { percent: 0, code: "", error: null as string | null };
  if (!promo.active || code.toUpperCase() !== promo.code.toUpperCase()) {
    return { percent: 0, code, error: "That code is not recognised." };
  }
  return { percent: promo.percent, code: promo.code, error: null };
}

/** Split a merchandise discount across line totals without going negative. */
export function allocateDiscount(totals: number[], requestedDiscount: number) {
  const shares = totals.map(() => 0);
  const subtotal = totals.reduce((sum, value) => sum + value, 0);
  let left = Math.max(0, Math.min(Math.round(requestedDiscount), subtotal));
  if (left === 0 || subtotal === 0) return shares;
  for (let index = 0; index < totals.length && left > 0; index += 1) {
    const last = index === totals.length - 1;
    const proportional = Math.round((totals[index] / subtotal) * Math.min(requestedDiscount, subtotal));
    const share = Math.min(totals[index], left, last ? left : proportional);
    shares[index] = share;
    left -= share;
  }
  for (let index = 0; index < totals.length && left > 0; index += 1) {
    const room = totals[index] - shares[index];
    const extra = Math.min(room, left);
    shares[index] += extra;
    left -= extra;
  }
  return shares;
}
