"use client";

import { useActionState } from "react";
import { sendContact } from "@/server/shop-actions";
import type { FormState } from "@/lib/types";

const initial: FormState = { errors: {} };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);
  return (
    <form action={action} className="space-y-4">
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className="label" htmlFor="name">Name</label>
        <input className="field" id="name" name="name" required autoComplete="name" />
        {state.errors.name ? <p className="error">{state.errors.name}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="field" id="email" name="email" type="email" required autoComplete="email" />
        {state.errors.email ? <p className="error">{state.errors.email}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="phone">Phone</label>
        <input className="field" id="phone" name="phone" type="tel" autoComplete="tel" />
        {state.errors.phone ? <p className="error">{state.errors.phone}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="body">Message</label>
        <textarea className="field" id="body" name="body" required maxLength={2000} />
        {state.errors.body ? <p className="error">{state.errors.body}</p> : null}
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
