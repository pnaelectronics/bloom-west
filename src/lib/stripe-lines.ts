import { allocateDiscount } from "@/lib/pricing";
import type { Order } from "@/lib/types";

export function buildStripeLineItems(order: Order) {
  const shares = allocateDiscount(
    order.lines.map((line) => line.lineTotalCents),
    order.discountCents,
  );
  const items: {
    quantity: number;
    price_data: {
      currency: "aud";
      unit_amount: number;
      product_data: { name: string; description?: string };
    };
  }[] = [];
  order.lines.forEach((line, index) => {
    const amount = line.lineTotalCents - (shares[index] ?? 0);
    if (amount <= 0) return;
    const addonNote = line.addons.length ? `Add-ons: ${line.addons.map((addon) => addon.name).join(", ")}.` : "";
    const productData: { name: string; description?: string } = {
      name: `${line.name} — ${line.sizeLabel} × ${line.quantity}`.slice(0, 120),
    };
    if (addonNote) productData.description = addonNote.slice(0, 200);
    items.push({
      quantity: 1,
      price_data: { currency: "aud", unit_amount: amount, product_data: productData },
    });
  });
  if (order.deliveryCents > 0) {
    items.push({
      quantity: 1,
      price_data: {
        currency: "aud",
        unit_amount: order.deliveryCents,
        product_data: { name: `Delivery to ${order.recipient.suburb}`.slice(0, 120) },
      },
    });
  }
  return items;
}

export function stripeItemsTotal(order: Order) {
  return buildStripeLineItems(order).reduce((sum, item) => sum + item.price_data.unit_amount * item.quantity, 0);
}
