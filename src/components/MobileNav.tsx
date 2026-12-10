"use client";

import { useEffect, useRef } from "react";
import { brand } from "@/config/brand";
import { primaryNav } from "@/content/nav";
import { sitePath } from "@/lib/paths";

export function MobileNav({ count }: { count: number }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener("click", onClick);
    return () => dialog.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <button
        type="button"
        className="btn btn-line min-h-11 px-3 lg:hidden"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        Menu
      </button>
      <dialog ref={dialogRef} aria-label="Menu" className="ml-auto h-full w-[min(100%,22rem)] bg-paper text-ink">
        <div className="flex h-full flex-col gap-6 p-5">
          <div className="flex items-center justify-between">
            <p className="font-serif text-2xl">{brand.name}</p>
            <button type="button" className="btn btn-line min-h-11 px-3" onClick={() => dialogRef.current?.close()}>
              Close
            </button>
          </div>
          <form action={sitePath("/shop")} className="flex gap-2">
            <label className="sr-only" htmlFor="mobile-search">
              Search the shop
            </label>
            <input id="mobile-search" name="q" className="field" placeholder="Search flowers" />
            <button className="btn btn-primary px-3" type="submit">
              Go
            </button>
          </form>
          <nav className="flex flex-col gap-3 text-lg" aria-label="Mobile">
            {primaryNav.map((item) => (
              <a key={item.href} href={sitePath(item.href)} className="underline-offset-4 hover:underline">
                {item.label}
              </a>
            ))}
            <p className="pt-2 text-sm font-semibold uppercase tracking-[0.14em] text-muted">Occasions</p>
            {brand.occasions.map((occasion) => (
              <a key={occasion.id} href={sitePath(`/shop?occasion=${occasion.id}`)}>
                {occasion.label}
              </a>
            ))}
            <a href={sitePath("/cart")}>Cart ({count})</a>
          </nav>
        </div>
      </dialog>
    </>
  );
}
