import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { StaticShell } from "@/components/static/StaticShell";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  if (process.env.GITHUB_PAGES === "true") {
    return <StaticShell>{children}</StaticShell>;
  }
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
