import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/ProductEditor";
import { getProductById } from "@/lib/catalog";
import { deleteProduct } from "@/server/admin-actions";
import { DeleteProduct } from "@/components/DeleteProduct";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const product = getProductById(Number((await params).id));
  if (!product) notFound();
  const saved = (await searchParams).saved === "1";
  return (
    <div>
      <h1 className="font-serif text-4xl">Edit {product.name}</h1>
      {saved ? <p role="status" className="mt-4">Saved. <a className="underline" href={`/product/${product.slug}`}>View in the shop</a></p> : null}
      <div className="mt-6">
        <ProductEditor product={product} />
      </div>
      <div className="mt-10 border-t border-line pt-6">
        <DeleteProduct id={product.id} action={deleteProduct} />
      </div>
    </div>
  );
}
