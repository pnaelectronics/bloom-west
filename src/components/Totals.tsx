import { formatAud } from "@/lib/format";

export function Totals({
  subtotal,
  discount,
  delivery,
  total,
  gst,
  promoCode,
  deliveryLabel,
}: {
  subtotal: number;
  discount: number;
  delivery: number | null;
  total: number;
  gst: number;
  promoCode?: string;
  deliveryLabel?: string;
}) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-4">
        <dt>Subtotal</dt>
        <dd>{formatAud(subtotal)}</dd>
      </div>
      {discount > 0 ? (
        <div className="flex justify-between gap-4">
          <dt>Promo {promoCode}</dt>
          <dd>−{formatAud(discount)}</dd>
        </div>
      ) : null}
      <div className="flex justify-between gap-4">
        <dt>Delivery</dt>
        <dd>{delivery == null ? deliveryLabel || "Calculated at checkout" : formatAud(delivery)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-semibold">
        <dt>Total, incl. GST</dt>
        <dd>{formatAud(total)}</dd>
      </div>
      <div className="flex justify-between gap-4 text-muted">
        <dt>GST included</dt>
        <dd>{formatAud(gst)}</dd>
      </div>
    </dl>
  );
}
