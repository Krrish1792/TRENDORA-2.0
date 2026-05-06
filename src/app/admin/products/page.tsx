"use client";

import { useEffect, useMemo, useState } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";
import ProductForm, { ProductFormValues } from "@/components/admin/ProductForm";

type Product = {
  id: string;
  name: string;
  tribe: string;
  image_url: string | null;
  price: number;
  description: string | null;
  sizes: string[] | null;
  stock: number | null;
  is_active: boolean;
};

function toFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    tribe: product.tribe,
    price: String(product.price),
    description: product.description || "",
    stock: String(product.stock || 0),
    sizes: product.sizes || [],
    isActive: product.is_active,
  };
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");

  const loadProducts = async () => {
    setError("");
    const response = await fetch("/api/admin/products", { cache: "no-store" });
    const result = (await response.json()) as { success?: boolean; products?: Product[]; error?: string };
    if (!response.ok || !result.success) {
      setError(result.error || "Failed to load products.");
      return;
    }
    setProducts(result.products || []);
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const handleToggleActive = async (product: Product) => {
    const body = new FormData();
    body.append("id", product.id);
    body.append("name", product.name);
    body.append("tribe", product.tribe);
    body.append("price", String(product.price));
    body.append("description", product.description || "");
    body.append("stock", String(product.stock || 0));
    body.append("sizes", JSON.stringify(product.sizes || []));
    body.append("isActive", String(!product.is_active));

    const response = await fetch("/api/admin/products", { method: "PUT", body });
    const result = (await response.json()) as { success?: boolean; error?: string };
    if (!response.ok || !result.success) {
      setError(result.error || "Failed to update product.");
      return;
    }

    setProducts((prev) =>
      prev.map((item) => (item.id === product.id ? { ...item, is_active: !product.is_active } : item)),
    );
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(`Delete "${product.name}"?`);
    if (!confirmed) return;

    const response = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: product.id, imageUrl: product.image_url }),
    });
    const result = (await response.json()) as { success?: boolean; error?: string };
    if (!response.ok || !result.success) {
      setError(result.error || "Failed to delete product.");
      return;
    }
    setProducts((prev) => prev.filter((item) => item.id !== product.id));
  };

  const handleSaveEdit = async (values: ProductFormValues, imageFile: File | null) => {
    if (!editing) return;

    setEditError("");
    setEditSuccess("");
    const body = new FormData();
    body.append("id", editing.id);
    body.append("name", values.name);
    body.append("tribe", values.tribe);
    body.append("price", values.price);
    body.append("description", values.description);
    body.append("stock", values.stock || "0");
    body.append("sizes", JSON.stringify(values.sizes));
    body.append("isActive", String(values.isActive));
    if (imageFile) body.append("image", imageFile);

    setIsSavingEdit(true);
    try {
      const response = await fetch("/api/admin/products", { method: "PUT", body });
      const result = (await response.json()) as { success?: boolean; product?: Product; error?: string };
      if (!response.ok || !result.success || !result.product) {
        setEditError(result.error || "Failed to update product.");
        return;
      }
      setProducts((prev) => prev.map((item) => (item.id === editing.id ? result.product! : item)));
      setEditSuccess("Product updated successfully.");
      setTimeout(() => setEditing(null), 600);
    } catch {
      setEditError("Unable to update product right now.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const rows = useMemo(() => products, [products]);

  return (
    <AdminLayoutShell title="Products">
      {error ? <p className="mb-4 font-inter text-sm text-red-400">{error}</p> : null}
      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-card">
        <table className="min-w-[900px] w-full border-collapse">
          <thead>
            <tr className="border-b border-[#2A2A2A] text-left">
              {["Image", "Name", "Tribe", "Price", "Stock", "Active", "Actions"].map((head) => (
                <th key={head} className="px-4 py-3 font-inter text-xs uppercase tracking-[0.15em] text-gray-500">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((product) => (
              <tr key={product.id} className="border-b border-[#202020]">
                <td className="px-4 py-3">
                  <img src={product.image_url || ""} alt={product.name} className="h-14 w-12 rounded object-cover" />
                </td>
                <td className="px-4 py-3 font-inter text-sm">{product.name}</td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">{product.tribe}</td>
                <td className="px-4 py-3 font-inter text-sm text-purple">Rs {product.price}</td>
                <td className="px-4 py-3 font-inter text-sm text-gray-300">{product.stock || 0}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-3 py-1 font-inter text-xs ${
                      product.is_active ? "bg-green-500/20 text-green-300" : "bg-gray-500/20 text-gray-300"
                    }`}
                  >
                    {product.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(product)}
                      className="rounded-lg border border-purple/50 px-3 py-1 text-xs text-purple"
                    >
                      Toggle Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(product)}
                      className="rounded-lg border border-[#3B3B3B] px-3 py-1 text-xs text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(product)}
                      className="rounded-lg border border-red-500/40 px-3 py-1 text-xs text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center font-inter text-sm text-gray-500">
                  No products found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="mb-3 rounded-lg border border-[#3B3B3B] bg-[#111] px-4 py-2 font-inter text-sm"
            >
              Close
            </button>
            <ProductForm
              initialValues={toFormValues(editing)}
              submitLabel="SAVE CHANGES"
              onSubmit={handleSaveEdit}
              isSubmitting={isSavingEdit}
              error={editError}
              success={editSuccess}
              initialImageUrl={editing.image_url}
            />
          </div>
        </div>
      ) : null}
    </AdminLayoutShell>
  );
}
