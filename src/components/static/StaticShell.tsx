import { Footer } from "@/components/Footer";
import { StaticHeader } from "@/components/static/StaticHeader";
import { TestBanner } from "@/components/static/TestBanner";

export function StaticShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TestBanner />
      <StaticHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
