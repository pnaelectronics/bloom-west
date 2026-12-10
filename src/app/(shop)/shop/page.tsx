import type { Metadata } from "next";
import { brand, categoryById, flowerById, occasionById, priceBandById } from "@/config/brand";
import { ProductCard } from "@/components/ProductCard";
import { Suspense } from "react";
import { StaticShop } from "@/components/static/StaticShop";
import { listProducts } from "@/lib/catalog";
import { sitePath } from "@/lib/paths";
import { parseShopQuery } from "@/lib/shop-query";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  if (process.env.GITHUB_PAGES === "true") {
    return { title: "Shop flowers", description: `Bouquets, plants and hampers from ${brand.name}, delivered across ${brand.deliveryArea}.` };
  }
  const query = parseShopQuery(await searchParams);
  const occasion = query.occasion ? occasionById(query.occasion) : undefined;
  const flower = query.flower ? flowerById(query.flower) : undefined;
  if (occasion) {
    return { title: `${occasion.label} flowers`, description: `${occasion.blurb} Delivered across ${brand.deliveryArea}.` };
  }
  if (flower) return { title: `${flower.label} delivery`, description: `${flower.label} from ${brand.name}, delivered across ${brand.deliveryArea}.` };
  return { title: "Shop flowers", description: `Bouquets, plants and hampers from ${brand.name}, delivered across ${brand.deliveryArea}.` };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.GITHUB_PAGES === "true") {
    return (
      <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-10">Loading the shop…</p>}>
        <StaticShop />
      </Suspense>
    );
  }
  const sp = await searchParams;
  const query = parseShopQuery(sp);
  const products = listProducts(query);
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
  const lede = occasion?.blurb || price?.lede || `Hand-tied in Perth and delivered across ${brand.deliveryArea}. Prices include GST.`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">The shop</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{lede}</p>
      <form action={sitePath("/shop")} className="mt-8 grid gap-3 border border-line bg-card p-4 md:grid-cols-3 lg:grid-cols-6">
        <label className="text-sm font-semibold">
          Occasion
          <select className="field mt-1" name="occasion" defaultValue={query.occasion ?? ""}>
            <option value="">Any</option>
            {brand.occasions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Flower
          <select className="field mt-1" name="flower" defaultValue={query.flower ?? ""}>
            <option value="">Any</option>
            {brand.flowers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Type
          <select className="field mt-1" name="category" defaultValue={query.category ?? ""}>
            <option value="">Any</option>
            {brand.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Price
          <select className="field mt-1" name="price" defaultValue={query.price ?? ""}>
            <option value="">Any</option>
            {brand.priceBands.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Sort
          <select className="field mt-1" name="sort" defaultValue={query.sort ?? "featured"}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
            <option value="name">Name, A–Z</option>
          </select>
        </label>
        <div className="flex items-end gap-2">
          {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
          <button className="btn btn-primary w-full" type="submit">
            Apply
          </button>
        </div>
      </form>
      <p className="mt-4 text-sm text-muted">Price filters use the Standard size.</p>
      <p className="mt-6 text-sm">
        {products.length} {products.length === 1 ? "arrangement" : "arrangements"}
      </p>
      {products.length === 0 ? (
        <p className="mt-8 max-w-lg text-lg">
          Nothing matches those filters. <a className="underline" href={sitePath("/shop")}>Clear them</a> and browse the full shop.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
