import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/server/admin-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/banner", label: "Banner" },
  { href: "/admin/messages", label: "Messages" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <header className="bg-pine text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em]">Studio desk</p>
            <a href="/admin" className="font-serif text-2xl">{brand.name} admin</a>
          </div>
          <nav className="flex flex-wrap items-center gap-4 text-sm" aria-label="Admin">
            {links.map((link) => (
              <a key={link.href} href={link.href} className="underline-offset-4 hover:underline">
                {link.label}
              </a>
            ))}
            <Link href="/" className="underline">View shop</Link>
            <form action={logout}>
              <button className="underline" type="submit">Log out</button>
            </form>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {children}
      </main>
    </div>
  );
}
