"use client";

export function DeleteProduct({ id, action }: { id: number; action: (formData: FormData) => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm("Remove this product from the shop?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-line" type="submit">Remove product</button>
    </form>
  );
}
