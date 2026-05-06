"use client";

import { ChangeEvent, DragEvent, FormEvent, useRef, useState } from "react";
import { ADMIN_SIZES, ADMIN_TRIBES } from "@/lib/admin";

export type ProductFormValues = {
  name: string;
  tribe: string;
  price: string;
  description: string;
  stock: string;
  sizes: string[];
  isActive: boolean;
};

type Props = {
  initialValues: ProductFormValues;
  submitLabel: string;
  onSubmit: (values: ProductFormValues, imageFile: File | null) => Promise<void>;
  isSubmitting: boolean;
  error: string;
  success: string;
  showImageRequiredHint?: boolean;
  initialImageUrl?: string | null;
};

const inputClass =
  "w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-sm text-white outline-none focus:border-purple";

export default function ProductForm({
  initialValues,
  submitLabel,
  onSubmit,
  isSubmitting,
  error,
  success,
  showImageRequiredHint,
  initialImageUrl,
}: Props) {
  const [values, setValues] = useState<ProductFormValues>(initialValues);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImageUrl || null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageFile = (file: File | null) => {
    setImageFile(file);
    if (file) setPreviewUrl(URL.createObjectURL(file));
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const onImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    handleImageFile(file);
  };

  const toggleSize = (size: string) => {
    setValues((prev) => {
      const hasSize = prev.sizes.includes(size);
      return {
        ...prev,
        sizes: hasSize ? prev.sizes.filter((item) => item !== size) : [...prev.sizes, size],
      };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(values, imageFile);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#262626] bg-card p-6">
      <div>
        <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Product Name *</label>
        <input
          value={values.name}
          onChange={(event) => setValues({ ...values, name: event.target.value })}
          className={inputClass}
          required
        />
      </div>

      <div>
        <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Select Tribe *</label>
        <select
          value={values.tribe}
          onChange={(event) => setValues({ ...values, tribe: event.target.value })}
          className={inputClass}
          required
        >
          <option value="">Choose tribe</option>
          {ADMIN_TRIBES.map((tribe) => (
            <option key={tribe} value={tribe}>
              {tribe}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Upload Product Image *</label>
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer rounded-xl border border-dashed border-[#3B3B3B] bg-[#151515] p-6 text-center"
        >
          <input ref={fileInputRef} type="file" accept="image/*" onChange={onImageChange} className="hidden" />
          {previewUrl ? (
            <img src={previewUrl} alt="Product preview" className="mx-auto h-40 rounded-lg object-cover" />
          ) : (
            <p className="font-inter text-sm text-gray-400">Click to upload or drag and drop image</p>
          )}
        </div>
        {showImageRequiredHint && !previewUrl ? (
          <p className="mt-2 font-inter text-xs text-yellow-300">Image is required before saving this product.</p>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Price in INR *</label>
          <input
            type="number"
            min={0}
            value={values.price}
            onChange={(event) => setValues({ ...values, price: event.target.value })}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Stock Quantity</label>
          <input
            type="number"
            min={0}
            value={values.stock}
            onChange={(event) => setValues({ ...values, stock: event.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Description *</label>
        <textarea
          value={values.description}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
          className={`${inputClass} min-h-28`}
          required
        />
      </div>

      <div>
        <label className="mb-3 block font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Available Sizes</label>
        <div className="flex flex-wrap gap-2">
          {ADMIN_SIZES.map((size) => {
            const selected = values.sizes.includes(size);
            return (
              <button
                type="button"
                key={size}
                onClick={() => toggleSize(size)}
                className={`rounded-lg border px-4 py-2 font-inter text-sm transition ${
                  selected ? "border-purple bg-purple/20 text-purple" : "border-[#333] text-gray-300 hover:border-purple/50"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-3 font-inter text-sm text-gray-200">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(event) => setValues({ ...values, isActive: event.target.checked })}
          className="h-4 w-4 accent-[#9B5DE5]"
        />
        Is Active (visible on site)
      </label>

      {error ? <p className="font-inter text-sm text-red-400">{error}</p> : null}
      {success ? <p className="font-inter text-sm text-green-400">{success}</p> : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-purple py-3 font-bebas text-2xl tracking-[0.08em] text-white transition hover:bg-[#8B4DD5] disabled:opacity-50"
      >
        {isSubmitting ? "SAVING..." : submitLabel}
      </button>
    </form>
  );
}
