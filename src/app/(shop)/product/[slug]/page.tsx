import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand, categoryById, occasionById } from "@/config/brand";
import { Gallery } from "@/components/Gallery";
import { Paragraphs } from "@/components/Paragraphs";
import { ProductCard } from "@/components/ProductCard";
import { ProductForm } from "@/components/ProductForm";
import { seedProducts } from "@/content/products";
import { StaticProductPage } from "@/components/static/StaticProductPage";
import { readCart } from "@/lib/cart";
import { getProductBySlug, relatedProducts } from "@/lib/catalog";
import { earliestDate, latestDate, perthNow } from "@/lib/delivery";
import { formatAud, jsonLd } from "@/lib/format";
import { sitePath } from "@/lib/paths";
import { siteUrl } from "@/lib/site";
import { staticProductBySlug } from "@/lib/static-catalog";

export function generateStaticParams() {
  if (process.env.GITHUB_PAGES !== "true") return [];
  return seedProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const product = process.env.GITHUB_PAGES === "true" ? staticProductBySlug(slug) : getProductBySlug(slug);
  if (!product || !product.active) return { title: "Not found" };
  return {
    title: product.name,
    description: product.summary,
    openGraph: { images: product.images[0] ? [{ url: product.images[0].src, alt: product.images[0].alt }] : undefined },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  if (process.env.GITHUB_PAGES === "true") {
    const staticProduct = staticProductBySlug(slug);
    if (!staticProduct) notFound();
    return <StaticProductPage product={staticProduct} />;
  }
  const sp = await searchParams;
  const product = getProductBySlug(slug);
  if (!product || !product.active) notFound();
  const cart = await readCart();
  const clock = perthNow();
  const minDate = earliestDate({ sameDay: true }, clock.ymd, clock.minutes);
  const maxDate = latestDate(clock.ymd);
  const initialDate = cart.deliveryDate && cart.deliveryDate >= minDate ? cart.deliveryDate : minDate;
  const added = sp.added === "1";
  const error = typeof sp.error === "string" ? sp.error : undefined;
  const related = relatedProducts(product);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    image: product.images.map((image) => `${siteUrl()}${image.src}`),
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "AUD",
      price: (product.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${siteUrl()}/product/${product.slug}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap gap-2">
          <li><Link className="underline" href="/">Home</Link></li>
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
            <ProductForm
              slug={product.slug}
              name={product.name}
              category={product.category}
              priceCents={product.priceCents}
              compareAtCents={product.compareAtCents}
              initialDate={initialDate}
              minDate={minDate}
              maxDate={maxDate}
              added={added}
              error={error}
            />
          </div>
        </div>
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-3xl">About this arrangement</h2>
          <div className="mt-3">
            <Paragraphs text={product.description} />
          </div>
          <p className="mt-4 text-sm text-muted">Photographs show the style. Seasonal flowers vary, and we substitute a stem of similar colour and value when we need to.</p>
        </section>
        <section>
          <h2 className="font-serif text-3xl">Care and delivery</h2>
          <p className="mt-3 leading-relaxed">{product.care}</p>
          <p className="mt-4 leading-relaxed">
            Order before {brand.sameDayCutoffLabel} for same-day delivery in our same-day suburbs. The studio is closed on Christmas Day.
          </p>
        </section>
      </div>
      {related.length ? (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="font-serif text-3xl">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
