"use client";

import { useActionState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { centsToDollarInput } from "@/lib/format";
import { saveProduct } from "@/server/admin-actions";
import type { FormState, Product } from "@/lib/types";

const initial: FormState = { errors: {} };

export function ProductEditor({ product }: { product: Product | null }) {
  const [state, action, pending] = useActionState(saveProduct, initial);
  return (
    <form action={action} className="grid gap-4" encType="multipart/form-data">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      {state.errors.form ? <p className="error">{state.errors.form}</p> : null}
      <label className="label" htmlFor="name">Name</label>
      <input className="field" id="name" name="name" required defaultValue={product?.name ?? ""} />
      {state.errors.name ? <p className="error">{state.errors.name}</p> : null}
      <label className="label" htmlFor="slug">Slug</label>
      <input className="field" id="slug" name="slug" defaultValue={product?.slug ?? ""} placeholder="Leave blank to build it from the name" />
      <label className="label" htmlFor="summary">Summary</label>
      <textarea className="field" id="summary" name="summary" required defaultValue={product?.summary ?? ""} />
      {state.errors.summary ? <p className="error">{state.errors.summary}</p> : null}
      <label className="label" htmlFor="description">Description</label>
      <textarea className="field" id="description" name="description" required defaultValue={product?.description ?? ""} />
      {state.errors.description ? <p className="error">{state.errors.description}</p> : null}
      <label className="label" htmlFor="care">Care notes</label>
      <textarea className="field" id="care" name="care" defaultValue={product?.care ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Category
          <select className="field mt-1" name="category" defaultValue={product?.category ?? "bouquet"}>
            {brand.categories.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Flower
          <select className="field mt-1" name="flower" defaultValue={product?.flower ?? "mixed"}>
            {brand.flowers.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
      </div>
      <fieldset>
        <legend className="label">Occasions</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {brand.occasions.map((occasion) => (
            <label key={occasion.id} className="flex items-center gap-2">
              <input type="checkbox" name="occasions" value={occasion.id} defaultChecked={product?.occasions.includes(occasion.id)} />
              {occasion.label}
            </label>
          ))}
        </div>
        {state.errors.occasions ? <p className="error">{state.errors.occasions}</p> : null}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="price">Standard price (AUD, incl. GST)</label>
          <input className="field" id="price" name="price" inputMode="decimal" required defaultValue={product ? centsToDollarInput(product.priceCents) : ""} />
          {state.errors.price ? <p className="error">{state.errors.price}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="compareAt">Was price, if on sale</label>
          <input className="field" id="compareAt" name="compareAt" inputMode="decimal" defaultValue={product?.compareAtCents ? centsToDollarInput(product.compareAtCents) : ""} />
          {state.errors.compareAt ? <p className="error">{state.errors.compareAt}</p> : null}
        </div>
      </div>
      <fieldset>
        <legend className="label">Photos to keep</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(product?.images ?? []).map((image) => (
            <label key={image.src} className="text-sm">
              <span className="relative mb-2 block aspect-[4/5] bg-paper-deep">
                <Image src={image.src} alt="" fill className="object-cover" sizes="160px" />
              </span>
              <input type="checkbox" name="keep" value={image.src} defaultChecked /> Keep
            </label>
          ))}
        </div>
      </fieldset>
      <label className="label" htmlFor="photos">Upload photos</label>
      <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple />
      <label className="label" htmlFor="extraImage">Or a path already on the site</label>
      <input className="field" id="extraImage" name="extraImage" placeholder="/images/roses-red.jpg" />
      {state.errors.photos ? <p className="error">{state.errors.photos}</p> : null}
      {state.errors.extraImage ? <p className="error">{state.errors.extraImage}</p> : null}
      <label className="flex items-center gap-2">
        <input type="checkbox" name="featured" value="1" defaultChecked={product?.featured ?? false} /> Featured on the best-seller sort
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="active" value="1" defaultChecked={product?.active ?? true} /> Visible in the shop
      </label>
      <button className="btn btn-primary w-fit" type="submit" disabled={pending}>{pending ? "Saving…" : "Save product"}</button>
    </form>
  );
}
