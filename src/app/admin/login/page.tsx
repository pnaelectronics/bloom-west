import Link from "next/link";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { login } from "@/server/admin-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await isAdmin()) redirect("/admin");
  const error = (await searchParams).error;
  const configured = adminConfigured();
  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-16">
      <p className="eyebrow">Studio desk</p>
      <h1 className="mt-2 font-serif text-4xl">Sign in</h1>
      {!configured ? (
        <p className="mt-4 border border-clay bg-card p-4">
          Admin is not configured. Set ADMIN_PASSWORD and SESSION_SECRET in the environment. The password is never stored in the code.
        </p>
      ) : (
        <form action={login} className="mt-6 space-y-4">
          {error === "1" ? <p role="alert" className="error">That password is not right.</p> : null}
          {error === "config" ? <p role="alert" className="error">The admin environment variables are missing.</p> : null}
          <label className="label" htmlFor="password">Password</label>
          <input className="field" id="password" name="password" type="password" autoComplete="current-password" required />
          <button className="btn btn-primary" type="submit">Sign in</button>
        </form>
      )}
      <Link className="mt-6 text-sm underline" href="/">Back to the shop</Link>
    </main>
  );
}
