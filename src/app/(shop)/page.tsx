import { ShopImage } from "@/components/ShopImage";
import { brand } from "@/config/brand";
import { bestSellerSlugs, flowerArt, occasionArt, reviews, trustPoints } from "@/content/home";
import { ProductCard } from "@/components/ProductCard";
import { defaultBanner } from "@/content/home";
import { listProducts } from "@/lib/catalog";
import { jsonLd } from "@/lib/format";
import { sitePath } from "@/lib/paths";
import { getBanner } from "@/lib/settings";
import { siteUrl } from "@/lib/site";
import { staticProducts } from "@/lib/static-catalog";

export default function HomePage() {
  const pages = process.env.GITHUB_PAGES === "true";
  const banner = pages ? defaultBanner() : getBanner();
  const products = pages ? staticProducts() : listProducts({});
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const picks = bestSellerSlugs.map((slug) => bySlug.get(slug)).filter((product) => product != null);
  const best = picks.length ? picks : products.filter((product) => product.featured).slice(0, 4);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: brand.name,
    url: siteUrl(),
    telephone: brand.phone,
    email: brand.email,
    image: `${siteUrl()}${banner.image}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: brand.street,
      addressLocality: brand.suburb,
      addressRegion: brand.state,
      postalCode: brand.postcode,
      addressCountry: "AU",
    },
    areaServed: brand.deliveryArea,
    priceRange: "$$",
    founder: brand.owner,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <section className="mx-auto grid max-w-6xl items-stretch gap-6 px-4 pb-8 pt-6 lg:grid-cols-12 lg:pt-10">
        <div className="order-2 flex flex-col justify-center py-4 lg:order-1 lg:col-span-6 lg:py-10">
          <p className="eyebrow">{banner.eyebrow}</p>
          <h1 className="mt-3 font-serif text-[clamp(2.5rem,6vw,4.6rem)] leading-[1.02] text-balance">{banner.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{banner.subtitle}</p>
          {banner.promoActive ? (
            <p className="mt-5 inline-flex w-fit items-center gap-2 border border-line bg-card px-3 py-2 text-sm">
              Code <strong>{banner.promoCode}</strong>
              <span aria-hidden="true">·</span>
              {banner.promoPercent}% off
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={sitePath(banner.ctaHref)}>
              {banner.ctaLabel}
            </a>
            <a className="btn btn-line" href={sitePath(banner.secondaryCtaHref)}>
              {banner.secondaryCtaLabel}
            </a>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] bg-paper-deep lg:order-2 lg:col-span-6 lg:aspect-auto lg:min-h-[620px]">
          <ShopImage src={banner.image} alt={banner.imageAlt} fill priority className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="best-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">The edit</p>
            <h2 id="best-heading" className="mt-1 font-serif text-3xl md:text-4xl">
              Best sellers
            </h2>
          </div>
          <a className="text-sm underline underline-offset-4" href={sitePath("/shop?sort=featured")}>
            Shop all
          </a>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {best.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="occasion-heading">
        <p className="eyebrow">Send it for</p>
        <h2 id="occasion-heading" className="mt-1 font-serif text-3xl md:text-4xl">
          Shop by occasion
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {brand.occasions.map((occasion) => {
            const art = occasionArt[occasion.id];
            return (
              <li key={occasion.id}>
                <a href={sitePath(`/shop?occasion=${occasion.id}`)} className="group relative block aspect-[4/5] overflow-hidden bg-paper-deep">
                  {art ? <ShopImage src={art.src} alt={art.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" /> : null}
                  <span className="absolute inset-x-0 bottom-0 bg-ink px-3 py-2 font-serif text-lg text-paper">{occasion.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="flower-heading">
        <p className="eyebrow">The stems</p>
        <h2 id="flower-heading" className="mt-1 font-serif text-3xl md:text-4xl">
          Shop by flower
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-5">
          {brand.flowers.map((flower) => {
            const art = flowerArt[flower.id];
            return (
              <li key={flower.id}>
                <a href={sitePath(`/shop?flower=${flower.id}`)} className="flex flex-col items-center gap-3 text-center">
                  <span className="relative h-28 w-28 overflow-hidden rounded-full bg-paper-deep sm:h-32 sm:w-32">
                    {art ? <ShopImage src={art.src} alt={art.alt} fill sizes="128px" className="object-cover" /> : null}
                  </span>
                  <span className="font-serif text-xl">{flower.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="price-heading">
        <p className="eyebrow">The budget</p>
        <h2 id="price-heading" className="mt-1 font-serif text-3xl md:text-4xl">
          Shop by price
        </h2>
        <p className="mt-2 text-sm text-muted">Filters use the Standard size. Prices include GST.</p>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <a href={sitePath("/shop?price=under-50")} className="flex min-h-40 flex-col justify-between bg-pine p-6 text-paper">
            <span className="font-serif text-3xl">Under $50</span>
            <span>Posies, pots and small kindnesses</span>
          </a>
          <a href={sitePath("/shop?price=50-80")} className="flex min-h-40 flex-col justify-between bg-clay p-6 text-paper">
            <span className="font-serif text-3xl">$50 – $80</span>
            <span>The size most people send</span>
          </a>
          <a href={sitePath("/shop?price=80-plus")} className="flex min-h-40 flex-col justify-between bg-ink p-6 text-paper">
            <span className="font-serif text-3xl">$80 and over</span>
            <span>Statement bunches and hampers</span>
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="trust-heading">
        <h2 id="trust-heading" className="font-serif text-3xl md:text-4xl">
          Delivered with care
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {trustPoints.map((point) => (
            <li key={point.title} className="border border-line bg-card p-5">
              <h3 className="font-serif text-2xl">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="review-heading">
        <p className="eyebrow">From the doorstep</p>
        <h2 id="review-heading" className="mt-1 font-serif text-3xl md:text-4xl">
          Customer notes
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.name}>
              <figure className="h-full border border-line bg-card p-6">
                <blockquote className="font-serif text-xl leading-snug">“{review.quote}”</blockquote>
                <figcaption className="mt-4 text-sm text-muted">
                  {review.name} · {review.place}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
