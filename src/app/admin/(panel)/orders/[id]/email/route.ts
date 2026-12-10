import { isAdmin } from "@/lib/auth";
import { renderOrderEmail } from "@/lib/email-template";
import { getOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response("Sign in required", { status: 401 });
  const order = getOrder((await context.params).id);
  if (!order) return new Response("Not found", { status: 404 });
  return new Response(renderOrderEmail(order), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
