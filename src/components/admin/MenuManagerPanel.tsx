"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { uploadAdminAsset } from "@/components/admin/admin-types";
import { Icon } from "@/components/ui/Icon";
import type { DbMenuItem, MenuCuisineTag } from "@/lib/backend/types";
import { menuNavCategories } from "@/lib/menu/catalog";
import type { MenuCategoryId } from "@/lib/menu/types";

const CUISINE_TAGS: MenuCuisineTag[] = [
  "Rajasthani",
  "North Indian",
  "Chinese",
  "Fast Food",
  "Desserts",
];

type DishFormState = {
  id: string | null;
  title: string;
  description: string;
  categoryId: Exclude<MenuCategoryId, "all">;
  cuisineTag: MenuCuisineTag;
  priceINR: string;
  prepTimeMins: string;
  imageUrl: string;
  isPopular: boolean;
  isChefSpecial: boolean;
  isJainAvailable: boolean;
  isAvailable: boolean;
};

const EMPTY_FORM: DishFormState = {
  id: null,
  title: "",
  description: "",
  categoryId: "thali",
  cuisineTag: "Rajasthani",
  priceINR: "240",
  prepTimeMins: "18",
  imageUrl: "/images/food/dal-baati-churma.webp",
  isPopular: true,
  isChefSpecial: false,
  isJainAvailable: true,
  isAvailable: true,
};

export function MenuManagerPanel({
  items,
  onRefresh,
}: {
  items: DbMenuItem[];
  onRefresh: () => Promise<void>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<DishFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The form renders above the list: bring it into view so Edit on a lower card is visible.
  const revealForm = () =>
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setError(null);
    setFormOpen(true);
    revealForm();
  };

  const openEdit = (item: DbMenuItem) => {
    setForm({
      id: item.id,
      title: item.title,
      description: item.description,
      categoryId: item.categoryId,
      cuisineTag: item.cuisineTag,
      priceINR: item.priceINR !== null ? String(item.priceINR) : "",
      prepTimeMins: String(item.prepTimeMins),
      imageUrl: item.imageUrl,
      isPopular: item.isPopular,
      isChefSpecial: item.isChefSpecial,
      isJainAvailable: item.isJainAvailable,
      isAvailable: item.isAvailable,
    });
    setError(null);
    setFormOpen(true);
    revealForm();
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadAdminAsset(file, "image");
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
      setFeedback(`Uploaded dish photo: ${res.fileName}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId,
        cuisineTag: form.cuisineTag,
        priceINR: form.priceINR.trim() === "" ? null : Number(form.priceINR),
        prepTimeMins: Number(form.prepTimeMins) || 18,
        imageUrl: form.imageUrl.trim(),
        isPopular: form.isPopular,
        isChefSpecial: form.isChefSpecial,
        isJainAvailable: form.isJainAvailable,
        isAvailable: form.isAvailable,
      };
      const url = form.id
        ? `/api/menu/${encodeURIComponent(form.id)}`
        : "/api/menu";
      const res = await fetch(url, {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to save dish.");
        return;
      }
      setFeedback(form.id ? `Updated "${form.title}"` : `Added "${form.title}" to Menu.`);
      setFormOpen(false);
      await onRefresh();
    } catch {
      setError("Network error saving dish.");
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (item: DbMenuItem) => {
    const res = await fetch(`/api/menu/${encodeURIComponent(item.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    if (res.ok) {
      setFeedback(
        `"${item.title}" marked ${!item.isAvailable ? "In Stock" : "Sold Out"}.`,
      );
      await onRefresh();
    }
  };

  const deleteItem = async (item: DbMenuItem) => {
    const res = await fetch(`/api/menu/${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback(`Removed "${item.title}" from Menu.`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-brand">
            Menu Catalog ({items.length} Pure-Veg Dishes)
          </h2>
          <p className="text-[13px] text-muted">
            Toggle availability instantly or add new Rajasthani specials to the live storefront
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {feedback && (
            <span
              role="status"
              className="rounded-full bg-[#e7f4e9] px-4 py-1.5 text-[12px] font-semibold text-[#1d6b34]"
            >
              {feedback}
            </span>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand transition-colors hover:bg-saffron-hover"
          >
            <Icon name="plus" className="size-4" />
            <span>Add New Dish</span>
          </button>
        </div>
      </div>

      {formOpen && (
        <form
          ref={formRef}
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-saffron-hover/50 bg-callout/45 p-6 shadow-card"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-brand">
              {form.id ? `Edit Dish: ${form.title}` : "Add New Pure-Veg Dish"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="grid size-8 cursor-pointer place-items-center rounded-full bg-surface text-brand"
            >
              <Icon name="close" className="size-4" />
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#fdece8] px-3.5 py-2 text-xs font-semibold text-[#9b2b14]">
              {error}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Dish Title (e.g. Mirchi Bada)"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  categoryId: e.target.value as Exclude<MenuCategoryId, "all">,
                }))
              }
              className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
            >
              {menuNavCategories
                .filter((c) => c.id !== "all")
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
            </select>
            <select
              value={form.cuisineTag}
              onChange={(e) =>
                setForm((p) => ({ ...p, cuisineTag: e.target.value as MenuCuisineTag }))
              }
              className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
            >
              {CUISINE_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              placeholder="Price INR (e.g. 180)"
              value={form.priceINR}
              onChange={(e) => setForm((p) => ({ ...p, priceINR: e.target.value }))}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm text-muted">
              <span className="shrink-0">Prep (mins)</span>
              <input
                type="number"
                min={5}
                aria-label="Prep time in minutes"
                value={form.prepTimeMins}
                onChange={(e) => setForm((p) => ({ ...p, prepTimeMins: e.target.value }))}
                className="min-w-0 flex-1 bg-transparent text-brand focus:outline-none"
              />
            </label>
          </div>

          <textarea
            rows={2}
            required
            placeholder="Dish description..."
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-brand"
          />

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Dish image path or URL"
              value={form.imageUrl}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              className="h-11 min-w-[220px] flex-1 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
            />
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-brand bg-surface px-4 text-xs font-semibold text-brand hover:bg-canvas">
              <Icon name="upload" className="size-4" />
              <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => void handleImageUpload(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-4 text-[12.5px] font-semibold text-brand">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
                />
                <span>In Stock</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isPopular}
                  onChange={(e) => setForm((p) => ({ ...p, isPopular: e.target.checked }))}
                />
                <span>Popular Dish</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isChefSpecial}
                  onChange={(e) => setForm((p) => ({ ...p, isChefSpecial: e.target.checked }))}
                />
                <span>Chef&apos;s Special</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isJainAvailable}
                  onChange={(e) => setForm((p) => ({ ...p, isJainAvailable: e.target.checked }))}
                />
                <span>Jain Option</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="h-11 cursor-pointer rounded-full bg-brand px-6 text-[13px] font-semibold text-white hover:bg-cocoa disabled:opacity-60"
            >
              {saving ? "Saving..." : form.id ? "Save Changes" : "Create Dish"}
            </button>
          </div>
        </form>
      )}

      {/* Dishes Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-canvas p-1">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  width={64}
                  height={64}
                  className="size-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-[16px] font-semibold leading-snug text-brand">
                    {item.title}
                  </h3>
                  <span className="font-display text-[15px] font-bold text-brand">
                    {item.priceINR !== null ? `₹${item.priceINR}` : "Ask"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-muted">
                  {item.categoryLabel} · {item.cuisineTag} · {item.prepTimeMins} mins
                </p>
                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-body">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => void toggleAvailability(item)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition-colors ${
                  item.isAvailable
                    ? "bg-[#e7f4e9] text-[#1d6b34] hover:bg-[#d5ebd9]"
                    : "bg-[#fdece8] text-[#9b2b14] hover:bg-[#fad8d0]"
                }`}
              >
                {item.isAvailable ? "In Stock" : "Sold Out"}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-canvas px-3 text-[11.5px] font-semibold text-brand hover:bg-callout"
                >
                  <Icon name="pencil" className="size-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => void deleteItem(item)}
                  aria-label={`Delete ${item.title}`}
                  className="grid size-8 cursor-pointer place-items-center rounded-full border border-[#c83e21]/25 text-[#9b2b14] hover:bg-[#fdece8]"
                >
                  <Icon name="trash" className="size-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
