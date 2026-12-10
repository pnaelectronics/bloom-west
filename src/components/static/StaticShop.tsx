"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { brand, categoryById, flowerById, occasionById, priceBandById } from "@/config/brand";
import { ProductCard } from "@/components/ProductCard";
import { filterStaticProducts } from "@/lib/static-catalog";
import { sitePath } from "@/lib/paths";
import type { ShopQuery } from "@/lib/types";

export function StaticShop() {
  const params = useSearchParams();
  const [draft, setDraft] = useState<ShopQuery>({
    occasion: params.get("occasion") || undefined,
    flower: params.get("flower") || undefined,
    category: params.get("category") || undefined,
    price: params.get("price") || undefined,
    sort: params.get("sort") || undefined,
    q: params.get("q") || undefined,
  });
  const query = useMemo<ShopQuery>(
    () => ({
      occasion: params.get("occasion") || undefined,
      flower: params.get("flower") || undefined,
      category: params.get("category") || undefined,
      price: params.get("price") || undefined,
      sort: params.get("sort") || undefined,
      q: params.get("q") || undefined,
    }),
    [params],
  );
  const products = filterStaticProducts(query);
  const occasion = query.occasion ? occasionById(query.occasion) : undefined;
  const flower = query.flower ? flowerById(query.flower) : undefined;
  const category = query.category ? categoryById(query.category) : undefined;
  const price = query.price ? priceBandById(query.price) : undefined;
  const title = occasion?.label
    ? `${occasion.label} flowers`
    : flower?.label
      ? flower.label
      : category?.label
        ? category.label
        : price?.label
          ? price.label
          : query.q
            ? `Results for “${query.q}”`
            : "Shop flowers";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">The shop</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        {occasion?.blurb || price?.lede || `Hand-tied in Perth and delivered across ${brand.deliveryArea}. Prices include GST.`}
      </p>
      <form action={sitePath("/shop")} className="mt-8 grid gap-3 border border-line bg-card p-4 md:grid-cols-3 lg:grid-cols-6">
        <label className="text-sm font-semibold">
          Occasion
          <select className="field mt-1" name="occasion" value={draft.occasion ?? ""} onChange={(event) => setDraft({ ...draft, occasion: event.target.value || undefined })}>
            <option value="">Any</option>
            {brand.occasions.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Flower
          <select className="field mt-1" name="flower" value={draft.flower ?? ""} onChange={(event) => setDraft({ ...draft, flower: event.target.value || undefined })}>
            <option value="">Any</option>
            {brand.flowers.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Type
          <select className="field mt-1" name="category" value={draft.category ?? ""} onChange={(event) => setDraft({ ...draft, category: event.target.value || undefined })}>
            <option value="">Any</option>
            {brand.categories.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Price
          <select className="field mt-1" name="price" value={draft.price ?? ""} onChange={(event) => setDraft({ ...draft, price: event.target.value || undefined })}>
            <option value="">Any</option>
            {brand.priceBands.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Sort
          <select className="field mt-1" name="sort" value={draft.sort ?? "featured"} onChange={(event) => setDraft({ ...draft, sort: event.target.value })}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
            <option value="name">Name, A–Z</option>
          </select>
        </label>
        <div className="flex items-end">
          {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
          <button className="btn btn-primary w-full" type="submit">Apply</button>
        </div>
      </form>
      <p className="mt-4 text-sm text-muted">Price filters use the Standard size.</p>
      <p className="mt-6 text-sm">{products.length} {products.length === 1 ? "arrangement" : "arrangements"}</p>
      {products.length === 0 ? (
        <p className="mt-8 text-lg">Nothing matches those filters. <a className="underline" href={sitePath("/shop")}>Clear them</a>.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
