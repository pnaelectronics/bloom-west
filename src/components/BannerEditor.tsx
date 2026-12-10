"use client";

import { useActionState } from "react";
import { saveBannerAction } from "@/server/admin-actions";
import type { Banner, FormState } from "@/lib/types";

const initial: FormState = { errors: {} };

export function BannerEditor({ banner }: { banner: Banner }) {
  const [state, action, pending] = useActionState(saveBannerAction, initial);
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      <label className="label" htmlFor="eyebrow">Eyebrow</label>
      <input className="field" id="eyebrow" name="eyebrow" defaultValue={banner.eyebrow} />
      <label className="label" htmlFor="title">Title</label>
      <input className="field" id="title" name="title" required defaultValue={banner.title} />
      {state.errors.title ? <p className="error">{state.errors.title}</p> : null}
      <label className="label" htmlFor="subtitle">Subtitle</label>
      <textarea className="field" id="subtitle" name="subtitle" required defaultValue={banner.subtitle} />
      {state.errors.subtitle ? <p className="error">{state.errors.subtitle}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ctaLabel">Button label</label>
          <input className="field" id="ctaLabel" name="ctaLabel" defaultValue={banner.ctaLabel} />
        </div>
        <div>
          <label className="label" htmlFor="ctaHref">Button link</label>
          <input className="field" id="ctaHref" name="ctaHref" defaultValue={banner.ctaHref} />
        </div>
      </div>
      {state.errors.ctaHref ? <p className="error">{state.errors.ctaHref}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="secondaryCtaLabel">Second link label</label>
          <input className="field" id="secondaryCtaLabel" name="secondaryCtaLabel" defaultValue={banner.secondaryCtaLabel} />
        </div>
        <div>
          <label className="label" htmlFor="secondaryCtaHref">Second link</label>
          <input className="field" id="secondaryCtaHref" name="secondaryCtaHref" defaultValue={banner.secondaryCtaHref} />
        </div>
      </div>
      {state.errors.secondaryCtaHref ? <p className="error">{state.errors.secondaryCtaHref}</p> : null}
      <label className="label" htmlFor="imageAlt">Photo description</label>
      <input className="field" id="imageAlt" name="imageAlt" defaultValue={banner.imageAlt} />
      <p className="text-sm text-muted">Current photo: {banner.image}</p>
      <label className="label" htmlFor="image">Replace with a path</label>
      <input className="field" id="image" name="image" placeholder="/images/hero.jpg" />
      <label className="label" htmlFor="bannerPhoto">Or upload a photo</label>
      <input id="bannerPhoto" name="photos" type="file" accept="image/jpeg,image/png,image/webp" />
      {state.errors.image ? <p className="error">{state.errors.image}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="promoCode">Promo code</label>
          <input className="field" id="promoCode" name="promoCode" defaultValue={banner.promoCode} />
          {state.errors.promoCode ? <p className="error">{state.errors.promoCode}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="promoPercent">Percent off</label>
          <input className="field" id="promoPercent" name="promoPercent" type="number" min={0} max={80} defaultValue={banner.promoPercent} />
          {state.errors.promoPercent ? <p className="error">{state.errors.promoPercent}</p> : null}
        </div>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="promoActive" value="1" defaultChecked={banner.promoActive} /> Code is active
      </label>
      <button className="btn btn-primary w-fit" disabled={pending} type="submit">{pending ? "Saving…" : "Save banner"}</button>
    </form>
  );
}
