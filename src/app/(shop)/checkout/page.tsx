import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { readCart } from "@/lib/cart";
import { resolveLines } from "@/lib/catalog";
import { cutoffMinutes, perthNow } from "@/lib/delivery";
import { getOrder } from "@/lib/orders";
import { getBanner } from "@/lib/settings";
import { paymentMode } from "@/lib/site";
import { StaticCheckout } from "@/components/static/StaticCheckout";
import { sitePath } from "@/lib/paths";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.GITHUB_PAGES === "true") return <StaticCheckout />;
  const sp = await searchParams;
  const cart = await readCart();
  const lines = resolveLines(cart.lines).filter((line) => line.available);
  const clock = perthNow();
  const banner = getBanner();
  const cancelledId = typeof sp.cancelled === "string" ? sp.cancelled : "";
  const cancelled = cancelledId ? getOrder(cancelledId) : null;
  const cancelledOrder =
    cancelled && cancelled.status === "pending_payment" ? { id: cancelled.id, number: cancelled.number } : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Checkout</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Tell us where it is going, when it should arrive, and what the card should say. Prices include GST.
      </p>
      {lines.length === 0 && !cancelledOrder ? (
        <p className="mt-8 text-lg">
          Your cart is empty. <a className="underline" href={sitePath("/shop")}>Browse the shop</a> first.
        </p>
      ) : lines.length === 0 ? (
        <div className="mt-8">
          <CheckoutForm
            lines={[]}
            promo={{ code: banner.promoCode, percent: banner.promoPercent, active: banner.promoActive }}
            today={clock.ymd}
            minutes={clock.minutes}
            cutoffMinutes={cutoffMinutes()}
            initialDate={cart.deliveryDate || clock.ymd}
            initialPromo={cart.promoCode}
            paymentMode={paymentMode()}
            cancelledOrder={cancelledOrder}
            stripeFailed={sp.stripe === "failed"}
          />
        </div>
      ) : (
        <div className="mt-8">
          <CheckoutForm
            lines={lines}
            promo={{ code: banner.promoCode, percent: banner.promoPercent, active: banner.promoActive }}
            today={clock.ymd}
            minutes={clock.minutes}
            cutoffMinutes={cutoffMinutes()}
            initialDate={cart.deliveryDate || clock.ymd}
            initialPromo={cart.promoCode}
            paymentMode={paymentMode()}
            cancelledOrder={cancelledOrder}
            stripeFailed={sp.stripe === "failed"}
          />
        </div>
      )}
    </div>
  );
}
