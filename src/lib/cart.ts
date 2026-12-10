import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { isSizeId } from "@/config/brand";
import type { Cart, CartLine } from "@/lib/types";

const COOKIE = "pp_cart";

function emptyCart(): Cart {
  return { lines: [], deliveryDate: null, promoCode: "" };
}

function sanitise(raw: unknown): Cart {
  if (!raw || typeof raw !== "object") return emptyCart();
  const record = raw as Partial<Cart>;
  const lines = Array.isArray(record.lines) ? record.lines.slice(0, 20).flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const item = line as Partial<CartLine>;
    const size = String(item.size ?? "");
    if (!isSizeId(size)) return [];
    const productId = Number(item.productId);
    if (!Number.isInteger(productId) || productId <= 0) return [];
    const quantity = Math.min(10, Math.max(1, Math.floor(Number(item.quantity) || 1)));
    const addonIds = Array.isArray(item.addonIds)
      ? item.addonIds.filter((id): id is string => typeof id === "string").slice(0, 8)
      : [];
    const cardMessage = typeof item.cardMessage === "string" ? item.cardMessage.slice(0, 300) : "";
    const id = typeof item.id === "string" && /^[a-f0-9]{8,32}$/.test(item.id) ? item.id : randomBytes(8).toString("hex");
    return [{ id, productId, size, addonIds, quantity, cardMessage }];
  }) : [];
  const deliveryDate = typeof record.deliveryDate === "string" ? record.deliveryDate : null;
  const promoCode = typeof record.promoCode === "string" ? record.promoCode.slice(0, 40) : "";
  return { lines, deliveryDate, promoCode };
}

export async function readCart() {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return emptyCart();
  try {
    return sanitise(JSON.parse(raw));
  } catch {
    return emptyCart();
  }
}

export async function writeCart(cart: Cart) {
  const value = JSON.stringify(cart);
  if (value.length > 3800) {
    throw new Error("The cart is too full to store. Remove an item and try again.");
  }
  const jar = await cookies();
  jar.set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearCart() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
}

export function newLineId() {
  return randomBytes(8).toString("hex");
}
