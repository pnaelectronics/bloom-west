import { brand } from "@/config/brand";
import { helpNav } from "@/content/nav";
import { Logo } from "@/components/Logo";
import { sitePath } from "@/lib/paths";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="no-print mt-16 bg-pine text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{brand.tagline}. Prices include GST.</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            {brand.name} works on Whadjuk Noongar boodja. We pay our respects to Elders past and present.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em]">Visit</p>
          <ul className="mt-3 space-y-2 text-sm">
            {helpNav.map((item) => (
              <li key={item.href}>
                <a className="underline-offset-4 hover:underline" href={sitePath(item.href)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm leading-relaxed">
          <p className="font-semibold uppercase tracking-[0.14em]">Studio</p>
          <p className="mt-3">
            {brand.street}
            <br />
            {brand.suburb} {brand.state} {brand.postcode}
            <br />
            {brand.addressNote}
          </p>
          <p className="mt-3">
            <a className="underline" href={brand.phoneHref}>
              {brand.phone}
            </a>
            <br />
            <a className="underline" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
          </p>
          <p className="mt-3">{brand.studioHours}</p>
        </div>
      </div>
      <div className="border-t border-pine-soft">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm">
          © {year} {brand.name}. A studio by {brand.owner}. Prices are in AUD and include GST.
        </p>
      </div>
    </footer>
  );
}
