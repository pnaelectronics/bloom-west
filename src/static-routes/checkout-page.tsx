import type { Metadata } from "next";
import { StaticCheckout } from "@/components/static/StaticCheckout";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return <StaticCheckout />;
}
