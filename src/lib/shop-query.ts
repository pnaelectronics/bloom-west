import type { ShopQuery } from "@/lib/types";

export function one(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
}

export function parseShopQuery(sp: Record<string, string | string[] | undefined>): ShopQuery {
  return {
    occasion: one(sp.occasion),
    flower: one(sp.flower),
    category: one(sp.category),
    price: one(sp.price),
    sort: one(sp.sort),
    q: one(sp.q),
  };
}
