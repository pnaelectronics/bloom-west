"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { primaryNav } from "@/content/nav";
import { Logo } from "@/components/Logo";
import { MobileNav } from "@/components/MobileNav";
import { cartCount, readBrowserCart, subscribeBrowserCart } from "@/lib/browser-store";
import { sitePath } from "@/lib/paths";

export function StaticHeader() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const sync = () => setCount(cartCount(readBrowserCart()));
    sync();
    return subscribeBrowserCart(sync);
  }, []);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-paper">
      <div className="bg-pine text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-sm">
          <p>
            Same-day delivery across {brand.deliveryArea} · order by {brand.sameDayCutoffLabel}
          </p>
          <a href={brand.phoneHref} className="underline-offset-4 hover:underline">
            {brand.phone}
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="shrink-0" aria-label={`${brand.name} home`}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-5 text-sm lg:flex" aria-label="Primary">
          {primaryNav.map((item) => (
            <a key={item.href} href={sitePath(item.href)} className="underline-offset-4 hover:underline">
              {item.label}
            </a>
          ))}
          <details className="relative">
            <summary className="cursor-pointer underline-offset-4 hover:underline">Occasions</summary>
            <div className="absolute left-0 top-full z-50 mt-2 min-w-56 border border-line bg-card p-3 shadow-sm">
              <ul className="flex flex-col gap-2">
                {brand.occasions.map((occasion) => (
                  <li key={occasion.id}>
                    <a href={sitePath(`/shop?occasion=${occasion.id}`)} className="hover:underline">
                      {occasion.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </nav>
        <form action={sitePath("/shop")} className="ml-auto hidden min-w-0 flex-1 md:flex md:max-w-xs">
          <label className="sr-only" htmlFor="site-search">
            Search the shop
          </label>
          <input id="site-search" name="q" className="field" placeholder="Search flowers" />
        </form>
        <a
          href={sitePath("/cart")}
          className="ml-auto inline-flex items-center gap-2 font-semibold md:ml-0"
          aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
        >
          Cart
          <span className="inline-flex h-6 min-w-6 items-center justify-center bg-clay px-1 text-xs text-paper">{count}</span>
        </a>
        <MobileNav count={count} />
      </div>
    </header>
  );
}
