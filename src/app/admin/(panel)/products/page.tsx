import Link from "next/link";
import { listAllProducts } from "@/lib/catalog";
import { formatAud } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductsAdmin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const removed = (await searchParams).removed === "1";
  const products = listAllProducts();
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl">Products</h1>
        <Link className="btn btn-primary" href="/admin/products/new">Add product</Link>
      </div>
      {removed ? <p role="status" className="mt-4">Product removed.</p> : null}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2">Name</th>
              <th>Price</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-line">
                <td className="py-3">
                  <a className="underline" href={`/admin/products/${product.id}`}>{product.name}</a>
                </td>
                <td>{formatAud(product.priceCents)}</td>
                <td>{product.category}</td>
                <td>{product.active ? "Visible" : "Hidden"}{product.featured ? " · featured" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
