import Link from "next/link";
import { BannerEditor } from "@/components/BannerEditor";
import { getBanner } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function BannerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const saved = (await searchParams).saved === "1";
  return (
    <div>
      <h1 className="font-serif text-4xl">Homepage banner</h1>
      <p className="mt-3 max-w-2xl text-muted">
        This is the Christmas promo, the buttons, and the code customers type at checkout. Colours, phone and delivery area stay in the brand config file.
      </p>
      {saved ? <p role="status" className="mt-4">Banner saved. <Link className="underline" href="/">See the home page</Link></p> : null}
      <div className="mt-6">
        <BannerEditor banner={getBanner()} />
      </div>
    </div>
  );
}
