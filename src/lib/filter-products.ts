import type { Product, ShopQuery } from "@/lib/types";

export function filterProducts(products: Product[], query: ShopQuery) {
  let list = products.filter((product) => product.active);
  if (query.occasion) list = list.filter((product) => product.occasions.includes(query.occasion!));
  if (query.flower) list = list.filter((product) => product.flower === query.flower);
  if (query.category) list = list.filter((product) => product.category === query.category);
  if (query.price === "under-50") list = list.filter((product) => product.priceCents < 5000);
  if (query.price === "50-80") {
    list = list.filter((product) => product.priceCents >= 5000 && product.priceCents <= 8000);
  }
  if (query.price === "80-plus") list = list.filter((product) => product.priceCents > 8000);
  if (query.q) {
    const needle = query.q.toLowerCase();
    list = list.filter((product) => {
      const haystack = [product.name, product.summary, product.flower, product.category, ...product.occasions]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name, "en-AU");
  if (query.sort === "price-asc") list.sort((a, b) => a.priceCents - b.priceCents || byName(a, b));
  else if (query.sort === "price-desc") list.sort((a, b) => b.priceCents - a.priceCents || byName(a, b));
  else if (query.sort === "name") list.sort(byName);
  else list.sort((a, b) => Number(b.featured) - Number(a.featured) || byName(a, b));
  return list;
}
