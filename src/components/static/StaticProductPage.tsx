import { brand, categoryById, occasionById } from "@/config/brand";
import { Gallery } from "@/components/Gallery";
import { Paragraphs } from "@/components/Paragraphs";
import { ProductCard } from "@/components/ProductCard";
import { StaticBuyBox } from "@/components/static/StaticBuyBox";
import { formatAud } from "@/lib/format";
import { sitePath } from "@/lib/paths";
import { relatedStaticProducts } from "@/lib/static-catalog";
import type { Product } from "@/lib/types";

export function StaticProductPage({ product }: { product: Product }) {
  const related = relatedStaticProducts(product);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap gap-2">
          <li><a className="underline" href={sitePath("/")}>Home</a></li>
          <li aria-hidden="true">/</li>
          <li><a className="underline" href={sitePath("/shop")}>Shop</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-2">
        <Gallery images={product.images} />
        <div>
          <p className="eyebrow">{occasionById(product.occasions[0] ?? "")?.label || categoryById(product.category)?.label}</p>
          <h1 className="mt-2 font-serif text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-3 text-lg text-muted">{product.summary}</p>
          <p className="mt-4 text-2xl font-semibold">
            From {formatAud(product.priceCents)}
            {product.compareAtCents ? <span className="ml-2 text-base font-normal text-muted line-through">{formatAud(product.compareAtCents)}</span> : null}
          </p>
          <p className="text-sm text-muted">Standard size · AUD · incl. GST</p>
          <div className="mt-6">
            <StaticBuyBox product={product} />
          </div>
        </div>
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-3xl">About this arrangement</h2>
          <div className="mt-3"><Paragraphs text={product.description} /></div>
          <p className="mt-4 text-sm text-muted">Photographs show the style. Seasonal flowers vary, and we substitute a stem of similar colour and value when we need to.</p>
        </section>
        <section>
          <h2 className="font-serif text-3xl">Care and delivery</h2>
          <p className="mt-3 leading-relaxed">{product.care}</p>
          <p className="mt-4 leading-relaxed">Order before {brand.sameDayCutoffLabel} for same-day delivery in our same-day suburbs. The studio is closed on Christmas Day.</p>
        </section>
      </div>
      {related.length ? (
        <section className="mt-14">
          <h2 className="font-serif text-3xl">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {related.map((item) => <ProductCard key={item.slug} product={item} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
