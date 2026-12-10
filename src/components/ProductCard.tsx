import { ShopImage } from "@/components/ShopImage";
import { occasionById } from "@/config/brand";
import { formatAud } from "@/lib/format";
import { sitePath } from "@/lib/paths";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const occasion = occasionById(product.occasions[0] ?? "");
  const image = product.images[0];
  return (
    <article className="flex flex-col">
      <a href={sitePath(`/product/${product.slug}`)} className="relative block aspect-[4/5] overflow-hidden bg-paper-deep">
        {image ? (
          <ShopImage
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover"
          />
        ) : null}
        {product.compareAtCents ? (
          <span className="absolute left-3 top-3 bg-clay px-2 py-1 text-xs font-semibold uppercase tracking-wide text-paper">
            Sale
          </span>
        ) : null}
      </a>
      <div className="pt-3">
        {occasion ? <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">{occasion.label}</p> : null}
        <h3 className="mt-1 font-serif text-xl leading-tight">
          <a href={sitePath(`/product/${product.slug}`)} className="hover:underline">
            {product.name}
          </a>
        </h3>
        <p className="mt-1 text-sm text-muted">{product.summary}</p>
        <p className="mt-2">
          <span className="font-semibold">{formatAud(product.priceCents)}</span>
          {product.compareAtCents ? (
            <span className="ml-2 text-muted line-through">{formatAud(product.compareAtCents)}</span>
          ) : null}
          <span className="mt-0.5 block text-xs text-muted">From · incl. GST</span>
        </p>
      </div>
    </article>
  );
}
