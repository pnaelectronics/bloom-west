"use client";

import { ShopImage } from "@/components/ShopImage";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";

export function Gallery({ images }: { images: ProductImage[] }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  if (!current) return <div className="aspect-[4/5] bg-paper-deep" />;
  return (
    <div>
      <div className="relative aspect-[4/5] bg-paper-deep">
        <ShopImage src={current.src} alt={current.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
      {images.length > 1 ? (
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {images.map((image, imageIndex) => (
            <li key={`${image.src}-${imageIndex}`}>
              <button
                type="button"
                className={`relative block aspect-[4/5] w-full overflow-hidden border ${imageIndex === index ? "border-pine" : "border-transparent"}`}
                aria-label={`Show photograph ${imageIndex + 1} of ${images.length}`}
                aria-current={imageIndex === index}
                onClick={() => setIndex(imageIndex)}
              >
                <ShopImage src={image.src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
