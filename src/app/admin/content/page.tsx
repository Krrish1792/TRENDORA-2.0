"use client";

import { useEffect, useMemo, useState } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";

type SettingsMap = Record<string, string>;
type AspectRatioOption = "original" | "square" | "portrait" | "landscape" | "widescreen";

const aspectRatioOptions: Array<{ value: AspectRatioOption; label: string }> = [
  { value: "original", label: "Original Ratio (No Crop)" },
  { value: "square", label: "Square (1:1)" },
  { value: "portrait", label: "Portrait (4:5)" },
  { value: "landscape", label: "Landscape (4:3)" },
  { value: "widescreen", label: "Widescreen (16:9)" },
];

const imageConfigs = [
  { key: "hero_image_url", title: "Hero Model Photo", description: "Main image shown on landing page right side" },
  { key: "collection_street_url", title: "Street Collection Image", description: "Collections section image" },
  { key: "collection_oversized_url", title: "Oversized Collection Image", description: "Collections section image" },
  { key: "collection_minimal_url", title: "Minimal Collection Image", description: "Collections section image" },
] as const;

const imageRatioSettingKey: Record<(typeof imageConfigs)[number]["key"], string> = {
  hero_image_url: "hero_image_ratio",
  collection_street_url: "collection_street_ratio",
  collection_oversized_url: "collection_oversized_ratio",
  collection_minimal_url: "collection_minimal_ratio",
};

function fileAccepts(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  return ["jpg", "jpeg", "png", "webp"].includes(ext);
}

function normalizeAspectRatio(value: string): AspectRatioOption {
  if (aspectRatioOptions.some((option) => option.value === value)) {
    return value as AspectRatioOption;
  }
  return "original";
}

function SettingImageUploader({
  title,
  description,
  value,
  aspectRatio,
  onAspectRatioChange,
  onUpload,
}: {
  title: string;
  description: string;
  value: string;
  aspectRatio: AspectRatioOption;
  onAspectRatioChange: (nextRatio: AspectRatioOption) => void;
  onUpload: (file: File, aspectRatio: AspectRatioOption) => Promise<void>;
}) {
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const previewUrl = useMemo(() => (pendingFile ? URL.createObjectURL(pendingFile) : value), [pendingFile, value]);

  const handleSave = async () => {
    if (!pendingFile) {
      setError("Select an image first.");
      return;
    }

    if (pendingFile.size > 5 * 1024 * 1024) {
      setError("Image must be 5MB or smaller.");
      return;
    }

    if (!fileAccepts(pendingFile)) {
      setError("Only jpg, png, webp images allowed.");
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);
    try {
      await onUpload(pendingFile, aspectRatio);
      setPendingFile(null);
      setSuccess("Saved successfully.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#262626] bg-card p-5">
      <h3 className="font-bebas text-3xl text-white">{title}</h3>
      <p className="mb-4 font-inter text-sm text-gray-400">{description}</p>
      <div
        className={`mb-4 overflow-hidden rounded-xl border border-[#333333] bg-[#111111] ${
          aspectRatio === "original" ? "h-44" : ""
        }`}
        style={
          aspectRatio === "original"
            ? undefined
            : {
                aspectRatio:
                  aspectRatio === "square"
                    ? "1 / 1"
                    : aspectRatio === "portrait"
                      ? "4 / 5"
                      : aspectRatio === "landscape"
                        ? "4 / 3"
                        : "16 / 9",
              }
        }
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={title}
            className={`h-full w-full ${aspectRatio === "original" ? "object-contain" : "object-cover"}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-inter text-sm text-gray-500">No image uploaded yet</div>
        )}
      </div>
      <label className="mb-2 block font-inter text-xs uppercase tracking-[0.12em] text-gray-500">Select Aspect Ratio</label>
      <select
        value={aspectRatio}
        onChange={(event) => onAspectRatioChange(event.target.value as AspectRatioOption)}
        className="mb-3 block w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-sm text-white outline-none focus:border-purple"
      >
        {aspectRatioOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <input
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(event) => setPendingFile(event.target.files?.[0] || null)}
        className="mb-3 block w-full rounded-xl border border-dashed border-[#333333] bg-[#161616] p-3 font-inter text-sm text-gray-300 hover:bg-[#1A1A1A]"
      />
      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={isSaving}
        className="w-full rounded-xl bg-purple py-3 font-bebas text-xl tracking-[0.08em] hover:bg-[#8B4DD5] disabled:opacity-50"
      >
        {isSaving ? "SAVING..." : "SAVE"}
      </button>
      {error ? <p className="mt-2 font-inter text-xs text-red-400">{error}</p> : null}
      {success ? <p className="mt-2 font-inter text-xs text-green-400">{success}</p> : null}
    </div>
  );
}

export default function AdminContentPage() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [error, setError] = useState("");
  const [savingText, setSavingText] = useState(false);
  const [textSaved, setTextSaved] = useState("");

  const [featuredLabel, setFeaturedLabel] = useState("Featured Drop");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [footerTagline, setFooterTagline] = useState("India's First Style Identity Platform");

  const loadSettings = async () => {
    setError("");
    await fetch("/api/admin/setup", { method: "POST" });
    const response = await fetch("/api/admin/content", { cache: "no-store" });
    const result = (await response.json()) as {
      success?: boolean;
      error?: string;
      hint?: string;
      settings?: Array<{ key: string; value: string }>;
    };

    if (!response.ok || !result.success) {
      setError(
        `${result.error || "Failed to load content settings"}${
          result.hint ? `\n${result.hint}\nRun SQL to create public.content_settings table.` : ""
        }`,
      );
      return;
    }

    const map: SettingsMap = {};
    for (const row of result.settings || []) {
      map[row.key] = row.value || "";
    }
    setSettings(map);
    setFeaturedLabel(map.featured_drop_label || "Featured Drop");
    setInstagramUrl(map.instagram_url || "");
    setTwitterUrl(map.twitter_url || "");
    setFooterTagline(map.footer_tagline || "India's First Style Identity Platform");
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  const uploadImage = async (key: (typeof imageConfigs)[number]["key"], file: File, aspectRatio: AspectRatioOption) => {
    const body = new FormData();
    body.append("key", key);
    body.append("image", file);
    body.append("aspect_ratio", aspectRatio);
    const response = await fetch("/api/admin/content", { method: "POST", body });
    const result = (await response.json()) as {
      success?: boolean;
      error?: string;
      value?: string;
      aspect_ratio_key?: string;
      aspect_ratio_value?: string;
    };
    if (!response.ok || !result.success || !result.value) {
      throw new Error(result.error || "Failed to upload image");
    }
    setSettings((prev) => ({
      ...prev,
      [key]: result.value!,
      ...(result.aspect_ratio_key && result.aspect_ratio_value
        ? { [result.aspect_ratio_key]: result.aspect_ratio_value }
        : {}),
    }));
  };

  const saveTextSetting = async (key: string, value: string) => {
    const body = new FormData();
    body.append("key", key);
    body.append("value", value);
    const response = await fetch("/api/admin/content", { method: "POST", body });
    const result = (await response.json()) as { success?: boolean; error?: string; value?: string };
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to save setting");
    }
    setSettings((prev) => ({ ...prev, [key]: result.value || "" }));
  };

  const handleSaveTextSettings = async () => {
    setSavingText(true);
    setTextSaved("");
    setError("");
    try {
      await Promise.all([
        saveTextSetting("featured_drop_label", featuredLabel),
        saveTextSetting("instagram_url", instagramUrl),
        saveTextSetting("twitter_url", twitterUrl),
        saveTextSetting("footer_tagline", footerTagline),
      ]);
      setTextSaved("Text settings saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save text settings.");
    } finally {
      setSavingText(false);
    }
  };

  return (
    <AdminLayoutShell title="Content Management">
      {error ? (
        <p className="mb-4 whitespace-pre-line rounded-xl border border-red-500/30 bg-red-500/10 p-3 font-inter text-sm text-red-300">
          {error}
        </p>
      ) : null}

      <div className="mb-6">
        <SettingImageUploader
          title="Hero Model Photo"
          description="Main image shown on landing page right side"
          value={settings.hero_image_url || ""}
          aspectRatio={normalizeAspectRatio(settings.hero_image_ratio || "original")}
          onAspectRatioChange={(nextRatio) => setSettings((prev) => ({ ...prev, hero_image_ratio: nextRatio }))}
          onUpload={(file, aspectRatio) => uploadImage("hero_image_url", file, aspectRatio)}
        />
      </div>

      <section className="mb-6 rounded-2xl border border-[#262626] bg-card p-5">
        <h3 className="font-bebas text-3xl">Collections Section Images</h3>
        <p className="mb-4 font-inter text-sm text-gray-400">3 images for Street, Oversized, Minimal sections</p>
        <div className="grid gap-4 md:grid-cols-3">
          {imageConfigs
            .filter((item) => item.key !== "hero_image_url")
            .map((config) => (
              <SettingImageUploader
                key={config.key}
                title={config.title}
                description={config.description}
                value={settings[config.key] || ""}
                aspectRatio={normalizeAspectRatio(settings[imageRatioSettingKey[config.key]] || "original")}
                onAspectRatioChange={(nextRatio) =>
                  setSettings((prev) => ({ ...prev, [imageRatioSettingKey[config.key]]: nextRatio }))
                }
                onUpload={(file, aspectRatio) => uploadImage(config.key, file, aspectRatio)}
              />
            ))}
        </div>
      </section>

      <section className="mb-6 rounded-2xl border border-[#262626] bg-card p-5">
        <h3 className="font-bebas text-3xl">Featured Drop Label</h3>
        <p className="mb-3 font-inter text-sm text-gray-400">Text shown above featured products on landing page</p>
        <input
          value={featuredLabel}
          onChange={(event) => setFeaturedLabel(event.target.value)}
          className="w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-sm outline-none focus:border-purple"
        />
      </section>

      <section className="rounded-2xl border border-[#262626] bg-card p-5">
        <h3 className="font-bebas text-3xl">Basic Site Settings</h3>
        <div className="mt-3 space-y-3">
          <input
            value={instagramUrl}
            onChange={(event) => setInstagramUrl(event.target.value)}
            placeholder="Instagram URL"
            className="w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-sm outline-none focus:border-purple"
          />
          <input
            value={twitterUrl}
            onChange={(event) => setTwitterUrl(event.target.value)}
            placeholder="Twitter/X URL"
            className="w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-sm outline-none focus:border-purple"
          />
          <input
            value={footerTagline}
            onChange={(event) => setFooterTagline(event.target.value)}
            placeholder="Footer tagline"
            className="w-full rounded-xl border border-[#2A2A2A] bg-[#151515] px-4 py-3 font-inter text-sm outline-none focus:border-purple"
          />
        </div>

        <button
          type="button"
          onClick={() => void handleSaveTextSettings()}
          disabled={savingText}
          className="mt-4 rounded-xl bg-purple px-8 py-3 font-bebas text-xl tracking-[0.08em] hover:bg-[#8B4DD5] disabled:opacity-50"
        >
          {savingText ? "SAVING..." : "SAVE"}
        </button>
        {textSaved ? <p className="mt-2 font-inter text-sm text-green-400">{textSaved}</p> : null}
      </section>
    </AdminLayoutShell>
  );
}
