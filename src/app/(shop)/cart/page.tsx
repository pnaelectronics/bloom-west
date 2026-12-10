import type { Metadata } from "next";
import { ShopImage } from "@/components/ShopImage";
import { readCart } from "@/lib/cart";
import { resolveLines } from "@/lib/catalog";
import { formatAud } from "@/lib/format";
import { summarise } from "@/lib/pricing";
import { removeLine, updateQuantity } from "@/server/shop-actions";
import { Totals } from "@/components/Totals";
import { StaticCart } from "@/components/static/StaticCart";
import { sitePath } from "@/lib/paths";

export const metadata: Metadata = { title: "Cart", robots: { index: false, follow: false } };

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.GITHUB_PAGES === "true") return <StaticCart />;
  const sp = await searchParams;
  const cart = await readCart();
  const lines = resolveLines(cart.lines);
  const available = lines.filter((line) => line.available);
  const subtotal = available.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const totals = summarise(subtotal, 0, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Cart</h1>
      {sp.error === "unavailable" ? (
        <p role="alert" className="mt-4 border border-clay bg-card p-4">Something in the cart is no longer available.</p>
      ) : null}
      {lines.length === 0 ? (
        <p className="mt-6 max-w-lg text-lg">
          Your cart is empty. <a className="underline" href={sitePath("/shop")}>Browse the shop</a> and choose a bunch.
        </p>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ul className="space-y-6">
            {lines.map((line) => (
              <li key={line.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-b border-line pb-6">
                <div className="relative aspect-[4/5] bg-paper-deep">
                  {line.image ? <ShopImage src={line.image} alt={line.imageAlt} fill sizes="96px" className="object-cover" /> : null}
                </div>
                <div>
                  {line.available ? (
                    <h2 className="font-serif text-2xl">
                      <a className="hover:underline" href={sitePath(`/product/${line.slug}`)}>{line.name}</a>
                    </h2>
                  ) : (
                    <h2 className="font-serif text-2xl">No longer available</h2>
                  )}
                  {line.available ? (
                    <>
                      <p className="text-sm text-muted">{line.sizeLabel} · {formatAud(line.unitPriceCents)} each</p>
                      {line.addons.length ? <p className="text-sm text-muted">Add-ons: {line.addons.map((addon) => addon.name).join(", ")}</p> : null}
                      {line.cardMessage ? <p className="mt-2 text-sm">Card: {line.cardMessage}</p> : null}
                      <p className="mt-2 font-semibold">{formatAud(line.lineTotalCents)}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <form action={updateQuantity}>
                          <input type="hidden" name="lineId" value={line.id} />
                          <input type="hidden" name="quantity" value={line.quantity - 1} />
                          <button className="btn btn-line min-h-11 px-3" type="submit" aria-label={`Reduce quantity of ${line.name}`} disabled={line.quantity <= 1}>
                            −
                          </button>
                        </form>
                        <span aria-live="polite">{line.quantity}</span>
                        <form action={updateQuantity}>
                          <input type="hidden" name="lineId" value={line.id} />
                          <input type="hidden" name="quantity" value={line.quantity + 1} />
                          <button className="btn btn-line min-h-11 px-3" type="submit" aria-label={`Increase quantity of ${line.name}`} disabled={line.quantity >= 10}>
                            +
                          </button>
                        </form>
                      </div>
                    </>
                  ) : null}
                  <form action={removeLine} className="mt-2">
                    <input type="hidden" name="lineId" value={line.id} />
                    <button className="text-sm underline" type="submit">Remove</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
          <aside className="border border-line bg-card p-5">
            <h2 className="font-serif text-2xl">Summary</h2>
            <div className="mt-4">
              <Totals subtotal={totals.subtotalCents} discount={0} delivery={null} total={totals.subtotalCents} gst={Math.round(totals.subtotalCents / 11)} />
            </div>
            <a className="btn btn-primary mt-5 w-full" href={sitePath("/checkout")}>Checkout</a>
          </aside>
        </div>
      )}
    </div>
  );
}
