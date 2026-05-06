"use client";

import { useState } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";
import ProductForm, { ProductFormValues } from "@/components/admin/ProductForm";

const emptyValues: ProductFormValues = {
  name: "",
  tribe: "",
  price: "",
  description: "",
  stock: "0",
  sizes: [],
  isActive: true,
};

export default function AddProductPage() {
  const [formKey, setFormKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (values: ProductFormValues, imageFile: File | null) => {
    setError("");
    setSuccess("");

    if (!imageFile) {
      setError("Please upload a product image.");
      return;
    }

    if (!values.name || !values.tribe || !values.price || !values.description) {
      setError("Please fill all required fields.");
      return;
    }

    const body = new FormData();
    body.append("name", values.name);
    body.append("tribe", values.tribe);
    body.append("price", values.price);
    body.append("description", values.description);
    body.append("stock", values.stock || "0");
    body.append("sizes", JSON.stringify(values.sizes));
    body.append("isActive", String(values.isActive));
    body.append("image", imageFile);

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/products", { method: "POST", body });
      const result = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !result.success) {
        setError(result.error || "Failed to save product");
        return;
      }

      setSuccess("Product saved successfully.");
      setFormKey((key) => key + 1);
    } catch {
      setError("Unable to save product right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminLayoutShell title="Add Product">
      <ProductForm
        key={formKey}
        initialValues={emptyValues}
        submitLabel="SAVE PRODUCT"
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={error}
        success={success}
        showImageRequiredHint
      />
    </AdminLayoutShell>
  );
}
