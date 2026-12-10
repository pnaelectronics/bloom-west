import "server-only";

import { brand, isSizeId } from "@/config/brand";
import { getDb } from "@/lib/db";
import { sizePrice } from "@/lib/pricing";
import type { CartLine, Product, ProductImage, ResolvedLine, ShopQuery } from "@/lib/types";

type Row = Record<string, unknown>;

function text(row: Row, key: string) {
  const value = row[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function integer(row: Row, key: string) {
  const value = row[key];
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  return Number(value ?? 0);
}

function parseImages(value: string): ProductImage[] {
  try {
    const parsed = JSON.parse(value) as ProductImage[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((image) => image && typeof image.src === "string");
  } catch {
    return [];
  }
}

function mapProduct(row: Row): Product {
  let occasions: string[] = [];
  try {
    const parsed = JSON.parse(text(row, "occasions")) as unknown;
    if (Array.isArray(parsed)) occasions = parsed.filter((item) => typeof item === "string");
  } catch {
    occasions = [];
  }
  return {
    id: integer(row, "id"),
    slug: text(row, "slug"),
    name: text(row, "name"),
    summary: text(row, "summary"),
    description: text(row, "description"),
    care: text(row, "care"),
    priceCents: integer(row, "price_cents"),
    compareAtCents: row.compare_at_cents == null ? null : integer(row, "compare_at_cents"),
    category: text(row, "category"),
    flower: text(row, "flower"),
    occasions,
    images: parseImages(text(row, "images")),
    featured: integer(row, "featured") === 1,
    active: integer(row, "active") === 1,
  };
}

export function listAllProducts() {
  const rows = getDb().prepare("SELECT * FROM products ORDER BY name COLLATE NOCASE").all() as Row[];
  return rows.map(mapProduct);
}

export function listProducts(query: ShopQuery) {
  let products = listAllProducts().filter((product) => product.active);
  if (query.occasion) products = products.filter((product) => product.occasions.includes(query.occasion!));
  if (query.flower) products = products.filter((product) => product.flower === query.flower);
  if (query.category) products = products.filter((product) => product.category === query.category);
  if (query.price === "under-50") products = products.filter((product) => product.priceCents < 5000);
  if (query.price === "50-80") {
    products = products.filter((product) => product.priceCents >= 5000 && product.priceCents <= 8000);
  }
  if (query.price === "80-plus") products = products.filter((product) => product.priceCents > 8000);
  if (query.q) {
    const needle = query.q.toLowerCase();
    products = products.filter((product) => {
      const haystack = [product.name, product.summary, product.flower, product.category, ...product.occasions]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name, "en-AU");
  if (query.sort === "price-asc") products.sort((a, b) => a.priceCents - b.priceCents || byName(a, b));
  else if (query.sort === "price-desc") products.sort((a, b) => b.priceCents - a.priceCents || byName(a, b));
  else if (query.sort === "name") products.sort(byName);
  else products.sort((a, b) => Number(b.featured) - Number(a.featured) || byName(a, b));
  return products;
}

export function getProductBySlug(slug: string) {
  const row = getDb().prepare("SELECT * FROM products WHERE slug = ?").get(slug) as Row | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: number) {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as Row | undefined;
  return row ? mapProduct(row) : null;
}

export function relatedProducts(product: Product, limit = 3) {
  return listProducts({})
    .filter((item) => item.id !== product.id)
    .map((item) => ({
      item,
      score:
        (item.flower === product.flower ? 2 : 0) +
        item.occasions.filter((occasion) => product.occasions.includes(occasion)).length,
    }))
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name, "en-AU"))
    .slice(0, limit)
    .map((entry) => entry.item);
}

function unavailable(line: CartLine): ResolvedLine {
  return {
    id: line.id,
    productId: line.productId,
    slug: "",
    name: "No longer available",
    image: "",
    imageAlt: "",
    size: isSizeId(line.size) ? line.size : "standard",
    sizeLabel: "",
    quantity: line.quantity,
    unitPriceCents: 0,
    compareAtCents: null,
    addons: [],
    cardMessage: line.cardMessage,
    lineTotalCents: 0,
    available: false,
  };
}

export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.map((line) => {
    const product = getProductById(line.productId);
    const sizeMeta = brand.sizes.find((size) => size.id === line.size);
    if (!product || !product.active || !sizeMeta) return unavailable(line);
    const priced = sizePrice(product.priceCents, line.size, product.compareAtCents);
    const addons = brand.addons.filter((addon) => line.addonIds.includes(addon.id));
    const addonSum = addons.reduce((sum, addon) => sum + addon.priceCents, 0);
    return {
      id: line.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.src ?? "",
      imageAlt: product.images[0]?.alt ?? product.name,
      size: line.size,
      sizeLabel: sizeMeta.label,
      quantity: line.quantity,
      unitPriceCents: priced.priceCents,
      compareAtCents: priced.compareAtCents,
      addons: addons.map((addon) => ({ id: addon.id, name: addon.name, priceCents: addon.priceCents })),
      cardMessage: line.cardMessage,
      lineTotalCents: (priced.priceCents + addonSum) * line.quantity,
      available: true,
    };
  });
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function uniqueSlug(base: string, exceptId?: number) {
  const root = slugify(base) || "bunch";
  let slug = root;
  let n = 2;
  while (true) {
    const existing = getProductBySlug(slug);
    if (!existing || existing.id === exceptId) return slug;
    slug = `${root}-${n}`;
    n += 1;
  }
}
