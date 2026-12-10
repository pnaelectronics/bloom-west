import { ProductEditor } from "@/components/ProductEditor";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="font-serif text-4xl">New product</h1>
      <div className="mt-6">
        <ProductEditor product={null} />
      </div>
    </div>
  );
}
