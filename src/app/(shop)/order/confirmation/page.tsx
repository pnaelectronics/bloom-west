import type { Metadata } from "next";
import { StaticConfirmation } from "@/components/static/StaticConfirmation";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false, follow: false } };

export default function ConfirmationPage() {
  return <StaticConfirmation />;
}
