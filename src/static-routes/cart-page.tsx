import type { Metadata } from "next";
import { StaticCart } from "@/components/static/StaticCart";

export const metadata: Metadata = { title: "Cart", robots: { index: false, follow: false } };

export default function CartPage() {
  return <StaticCart />;
}
