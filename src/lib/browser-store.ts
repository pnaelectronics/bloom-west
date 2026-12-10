import { brand, type SizeId } from "@/config/brand";
import type { Suburb } from "@/config/suburbs";
import { discountCents, resolvePromo, sizePrice, summarise } from "@/lib/pricing";
import { staticProductBySlug } from "@/lib/static-catalog";

const CART_KEY = "bloom-west-cart";
const ORDERS_KEY = "bloom-west-orders";
const SEQ_KEY = "bloom-west-order-seq";
const LAST_KEY = "bloom-west-last-order";
const EVENT = "bloom-west-cart-change";

export type BrowserLine = {
  id: string;
  slug: string;
  size: SizeId;
  addonIds: string[];
  quantity: number;
  cardMessage: string;
};

export type BrowserCart = {
  lines: BrowserLine[];
  deliveryDate: string | null;
  promoCode: string;
};

export type DemoOrder = {
  number: string;
  createdAt: string;
  sender: { name: string; email: string; phone: string };
  recipient: {
    name: string;
    phone: string;
    line1: string;
    line2: string;
    suburb: string;
    postcode: string;
    instructions: string;
  };
  delivery: { date: string; feeCents: number; sameDay: boolean };
  lines: {
    name: string;
    slug: string;
    sizeLabel: string;
    quantity: number;
    addons: string[];
    cardMessage: string;
    lineTotalCents: number;
  }[];
  promoCode: string | null;
  subtotalCents: number;
  discountCents: number;
  deliveryCents: number;
  totalCents: number;
  gstCents: number;
};

function emptyCart(): BrowserCart {
  return { lines: [], deliveryDate: null, promoCode: "" };
}

export function readBrowserCart(): BrowserCart {
  if (typeof window === "undefined") return emptyCart();
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return emptyCart();
    const parsed = JSON.parse(raw) as BrowserCart;
    if (!parsed || !Array.isArray(parsed.lines)) return emptyCart();
    return parsed;
  } catch {
    return emptyCart();
  }
}

export function writeBrowserCart(cart: BrowserCart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeBrowserCart(onChange: () => void) {
  const handler = () => onChange();
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function cartCount(cart: BrowserCart) {
  return cart.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function resolveBrowserLines(cart: BrowserCart) {
  return cart.lines.flatMap((line) => {
    const product = staticProductBySlug(line.slug);
    const size = brand.sizes.find((item) => item.id === line.size);
    if (!product || !size) return [];
    const priced = sizePrice(product.priceCents, line.size, product.compareAtCents);
    const addons = brand.addons.filter((addon) => line.addonIds.includes(addon.id));
    const addonSum = addons.reduce((sum, addon) => sum + addon.priceCents, 0);
    return [
      {
        ...line,
        name: product.name,
        image: product.images[0]?.src ?? "",
        imageAlt: product.images[0]?.alt ?? product.name,
        sizeLabel: size.label,
        unitPriceCents: priced.priceCents,
        addons,
        lineTotalCents: (priced.priceCents + addonSum) * line.quantity,
      },
    ];
  });
}

export function placeDemoOrder(input: {
  cart: BrowserCart;
  recipient: DemoOrder["recipient"];
  sender: DemoOrder["sender"];
  suburb: Suburb;
  date: string;
  promoCode: string;
}) {
  const lines = resolveBrowserLines(input.cart);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const promo = resolvePromo(input.promoCode, {
    code: brand.defaultPromo.code,
    percent: brand.defaultPromo.percent,
    active: brand.defaultPromo.active,
  });
  const discount = promo.error ? 0 : discountCents(subtotal, promo.percent);
  const totals = summarise(subtotal, discount, input.suburb.feeCents);
  const seq = Number(localStorage.getItem(SEQ_KEY) || "1000") + 1;
  localStorage.setItem(SEQ_KEY, String(seq));
  const order: DemoOrder = {
    number: `BW-${seq}`,
    createdAt: new Date().toISOString(),
    sender: input.sender,
    recipient: input.recipient,
    delivery: { date: input.date, feeCents: input.suburb.feeCents, sameDay: input.suburb.sameDay },
    lines: lines.map((line) => ({
      name: line.name,
      slug: line.slug,
      sizeLabel: line.sizeLabel,
      quantity: line.quantity,
      addons: line.addons.map((addon) => addon.name),
      cardMessage: line.cardMessage,
      lineTotalCents: line.lineTotalCents,
    })),
    promoCode: promo.error || promo.percent === 0 ? null : promo.code,
    subtotalCents: totals.subtotalCents,
    discountCents: totals.discountCents,
    deliveryCents: totals.deliveryCents,
    totalCents: totals.totalCents,
    gstCents: totals.gstCents,
  };
  const existing = readDemoOrders();
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...existing]));
  localStorage.setItem(LAST_KEY, order.number);
  writeBrowserCart(emptyCart());
  return order;
}

export function readDemoOrders(): DemoOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]") as DemoOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readLastDemoOrder() {
  const number = localStorage.getItem(LAST_KEY);
  return readDemoOrders().find((order) => order.number === number) ?? readDemoOrders()[0] ?? null;
}
