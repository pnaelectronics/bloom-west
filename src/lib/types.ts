import type { SizeId } from "@/config/brand";

export type ProductImage = { src: string; alt: string };

export type Product = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  description: string;
  care: string;
  priceCents: number;
  compareAtCents: number | null;
  category: string;
  flower: string;
  occasions: string[];
  images: ProductImage[];
  featured: boolean;
  active: boolean;
};

export type ProductSeed = Omit<Product, "id" | "active">;

export type CartLine = {
  id: string;
  productId: number;
  size: SizeId;
  addonIds: string[];
  quantity: number;
  cardMessage: string;
};

export type Cart = {
  lines: CartLine[];
  deliveryDate: string | null;
  promoCode: string;
};

export type ResolvedLine = {
  id: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  size: SizeId;
  sizeLabel: string;
  quantity: number;
  unitPriceCents: number;
  compareAtCents: number | null;
  addons: { id: string; name: string; priceCents: number }[];
  cardMessage: string;
  lineTotalCents: number;
  available: boolean;
};

export type Banner = {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  image: string;
  imageAlt: string;
  promoCode: string;
  promoPercent: number;
  promoActive: boolean;
};

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export const orderStatuses: { id: OrderStatus; label: string }[] = [
  { id: "pending_payment", label: "Pending payment" },
  { id: "confirmed", label: "Confirmed" },
  { id: "preparing", label: "Preparing" },
  { id: "out_for_delivery", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

export type Order = {
  id: string;
  number: string;
  status: OrderStatus;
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
    image: string;
    sizeLabel: string;
    quantity: number;
    unitPriceCents: number;
    addons: { name: string; priceCents: number }[];
    cardMessage: string;
    lineTotalCents: number;
  }[];
  promo: { code: string; percent: number; discountCents: number } | null;
  subtotalCents: number;
  discountCents: number;
  deliveryCents: number;
  totalCents: number;
  gstCents: number;
  payment: {
    mode: "demo" | "stripe";
    stripeSessionId: string | null;
    paidAt: string | null;
  };
  email: { mode: "pending" | "sending" | "mock" | "sent" | "failed"; detail: string };
};

export type ShopQuery = {
  occasion?: string;
  flower?: string;
  category?: string;
  price?: string;
  sort?: string;
  q?: string;
};

export type FormState = { errors: Record<string, string> };

export const emptyForm: FormState = { errors: {} };
