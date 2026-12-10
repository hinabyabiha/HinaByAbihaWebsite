"use client";
import { useCallback, useEffect, useState } from "react";
import { ImagePlus, LoaderCircle, Plus, Save, Trash2, X } from "lucide-react";
import type { AdminResource } from "@/lib/admin-resource";
import Image from "next/image";

type Field = {
  key: string;
  label: string;
  kind?:
    | "textarea"
    | "boolean"
    | "number"
    | "date"
    | "select"
    | "list"
    | "image"
    | "url";
  options?: string[];
  required?: boolean;
};
const fields: Record<AdminResource, Field[]> = {
  designs: [
    { key: "title", label: "Title", required: true },
    { key: "slug", label: "Page slug", required: true },
    { key: "short_description", label: "Short description" },
    { key: "description", label: "Full description", kind: "textarea" },
    { key: "category_id", label: "Category", kind: "select", options: [] },
    { key: "tags", label: "Tags (comma separated)", kind: "list" },
    { key: "thumbnail_url", label: "Cover image", kind: "image" },
    {
      key: "status",
      label: "Publishing",
      kind: "select",
      options: ["draft", "published"],
    },
    { key: "is_featured", label: "Feature on homepage", kind: "boolean" },
    { key: "sort_order", label: "Sort order", kind: "number" },
  ],
  packages: [
    { key: "name", label: "Package name", required: true },
    { key: "short_description", label: "Description", kind: "textarea" },
    {
      key: "price_type",
      label: "Price type",
      kind: "select",
      options: ["from", "fixed", "quote"],
      required: true,
    },
    { key: "price", label: "Price (PKR)", kind: "number" },
    { key: "duration", label: "Duration" },
    { key: "includes", label: "What's included (one per line)", kind: "list" },
    { key: "badge", label: "Badge" },
    { key: "image_url", label: "Package image", kind: "image" },
    { key: "is_visible", label: "Visible on packages page", kind: "boolean" },
    { key: "show_on_home", label: "Show on homepage", kind: "boolean" },
    { key: "sort_order", label: "Sort order", kind: "number" },
  ],
  categories: [
    { key: "name", label: "Category name", required: true },
    { key: "slug", label: "Slug", required: true },
    { key: "sort_order", label: "Sort order", kind: "number" },
  ],
  package_addons: [
    { key: "name", label: "Add-on", required: true },
    { key: "price", label: "Price", kind: "number" },
    { key: "price_note", label: "Price note" },
    { key: "sort_order", label: "Sort order", kind: "number" },
    { key: "is_visible", label: "Visible", kind: "boolean" },
  ],
  testimonials: [
    { key: "name", label: "Customer name", required: true },
    { key: "text", label: "Review", kind: "textarea", required: true },
    { key: "rating", label: "Rating (1â€“5)", kind: "number" },
    { key: "photo_url", label: "Photo", kind: "image" },
    { key: "is_visible", label: "Show publicly", kind: "boolean" },
    { key: "sort_order", label: "Sort order", kind: "number" },
  ],
  faqs: [
    { key: "question", label: "Question", kind: "textarea", required: true },
    { key: "answer", label: "Answer", kind: "textarea", required: true },
    { key: "is_visible", label: "Visible", kind: "boolean" },
    { key: "sort_order", label: "Sort order", kind: "number" },
  ],
  blocked_dates: [
    { key: "date", label: "Date to block", kind: "date", required: true },
    { key: "reason", label: "Reason / private note" },
  ],
};
type Item = Record<string, unknown> & { id: string };
function blank(resource: AdminResource) {
  return Object.fromEntries(
    fields[resource].map((f) => [
      f.key,
      f.kind === "boolean"
        ? false
        : f.kind === "number"
          ? 0
          : f.kind === "list"
            ? []
            : f.kind === "select"
              ? f.options?.[0] || ""
              : "",
    ]),
  );
}
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image could not be processed");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image compression failed"))),
      "image/webp",
      0.82,
    ),
  );
}
export function CrudManager({
  resource,
  title,
}: {
  resource: AdminResource;
  title: string;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );
  const [form, setForm] = useState<Record<string, unknown>>(blank(resource));
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [storage, setStorage] = useState<{
    bytes: number;
    files: number;
  } | null>(null);
  const [message, setMessage] = useState("");
  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/${resource}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setItems(body.items || []);
      if (resource === "designs") {
        const [cat, usage] = await Promise.all([
          fetch("/api/admin/categories"),
          fetch("/api/admin/storage"),
        ]);
        const [c, u] = await Promise.all([cat.json(), usage.json()]);
        setCategories(c.items || []);
        if (usage.ok) setStorage(u);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not load records");
    } finally {
      setLoading(false);
    }
  }, [resource]);
  useEffect(() => {
    // Loading applies state only after the network request resolves; the lint rule cannot follow this async boundary.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);
  function create() {
    setEditing(null);
    setForm(blank(resource));
    setOpen(true);
    setMessage("");
  }
  function edit(item: Item) {
    setEditing(item.id);
    const next: Record<string, unknown> = { ...blank(resource) };
    for (const f of fields[resource]) {
      const v = item[f.key];
      next[f.key] =
        f.kind === "list"
          ? Array.isArray(v)
            ? v.join("\n")
            : ""
          : (v ?? next[f.key]);
    }
    setForm(next);
    setOpen(true);
    setMessage("");
  }
  function change(key: string, value: unknown) {
    setForm((v) => ({ ...v, [key]: value }));
  }
  async function upload(key: string, file?: File) {
    if (!file) return;
    setUploading(key);
    setMessage("");
    try {
      if (!file.type.startsWith("image/"))
        throw new Error("Choose an image file");
      const blob = await compress(file);
      const fd = new FormData();
      fd.append(
        "file",
        new File([blob], "upload.webp", { type: "image/webp" }),
      );
      fd.append("folder", resource);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      change(key, body.url);
      if (key === "thumbnail_url") change("thumbnail_storage_path", body.path);
      setMessage("Image uploaded. Save this record to keep it.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Image upload failed");
    } finally {
      setUploading(null);
    }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const values = { ...form };
    for (const f of fields[resource]) {
      const v = values[f.key];
      if (f.kind === "list")
        values[f.key] = String(v || "")
          .split(/\n|,/)
          .map((x) => x.trim())
          .filter(Boolean);
      if (f.kind === "number") values[f.key] = v === "" ? null : Number(v);
      if ((f.kind === "url" || f.kind === "image") && v === "")
        values[f.key] = null;
      if (f.key === "category_id" && v === "") values[f.key] = null;
    }
    try {
      const res = await fetch(
        `/api/admin/${resource}${editing ? `?id=${editing}` : ""}`,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        },
      );
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Save failed");
      setOpen(false);
      await load();
      setMessage("Changes saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: Item) {
    if (
      !window.confirm(
        `Delete â€œ${String(item.title || item.name || item.question || item.date)}â€? This cannot be undone.`,
      )
    )
      return;
    try {
      const res = await fetch(`/api/admin/${resource}?id=${item.id}`, {
        method: "DELETE",
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      await load();
      setMessage("Record deleted.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not delete");
    }
  }
  function renderField(f: Field) {
    const value = form[f.key];
    if (f.kind === "boolean")
      return (
        <label className="crud-check" key={f.key}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => change(f.key, e.target.checked)}
          />
          {f.label}
        </label>
      );
    if (f.kind === "image")
      return (
        <label key={f.key}>
          {f.label}
          <input
            type="url"
            value={String(value || "")}
            onChange={(e) => change(f.key, e.target.value)}
            placeholder="Image URL"
          />
          <span className="upload-control">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => void upload(f.key, e.target.files?.[0])}
            />
            {uploading === f.key ? (
              <LoaderCircle size={15} className="spin" />
            ) : (
              <ImagePlus size={15} />
            )}{" "}
            Upload image (5 MB max)
          </span>
          {Boolean(value) && (
            <Image
              className="crud-image-preview"
              src={String(value)}
              alt="Selected upload preview"
              width={400}
              height={300}
            />
          )}
        </label>
      );
    if (f.kind === "select")
      return (
        <label key={f.key}>
          {f.label}
          <select
            required={f.required}
            value={String(value || "")}
            onChange={(e) => change(f.key, e.target.value)}
          >
            {f.key === "category_id" && <option value="">Uncategorized</option>}
            {f.key === "category_id"
              ? categories.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))
              : f.options?.map((o) => (
                  <option value={o} key={o}>
                    {o}
                  </option>
                ))}
          </select>
        </label>
      );
    if (f.kind === "textarea" || f.kind === "list")
      return (
        <label className="crud-wide" key={f.key}>
          {f.label}
          <textarea
            required={f.required}
            rows={f.kind === "list" ? 4 : 3}
            value={
              Array.isArray(value) ? value.join("\n") : String(value || "")
            }
            onChange={(e) => change(f.key, e.target.value)}
          />
        </label>
      );
    return (
      <label key={f.key}>
        {f.label}
        <input
          required={f.required}
          type={
            f.kind === "number"
              ? "number"
              : f.kind === "date"
                ? "date"
                : f.kind === "url"
                  ? "url"
                  : "text"
          }
          min={f.kind === "number" ? 0 : undefined}
          value={value === null ? "" : String(value ?? "")}
          onChange={(e) => change(f.key, e.target.value)}
        />
      </label>
    );
  }
  return (
    <section className="crud-manager">
      <div className="crud-toolbar">
        <div>
          <span className="eyebrow">STUDIO COLLECTION</span>
          <p>
            {items.length} {title.toLowerCase()} total
          </p>
        </div>
        <button className="button button-dark" onClick={create}>
          <Plus size={15} /> Add {title.slice(0, -1).toLowerCase()}
        </button>
      </div>
      {resource === "designs" && (
        <div className="storage-usage" aria-live="polite">
          <span>DESIGN STORAGE</span>
          <b>
            {storage
              ? `${(storage.bytes / 1024 / 1024).toFixed(1)} MB`
              : "Loading…"}
          </b>
          <small>
            {storage
              ? `${storage.files} uploaded images`
              : "Usage refreshes when this page loads"}
          </small>
        </div>
      )}
      {message && (
        <p className="crud-message" role="status">
          {message}
        </p>
      )}
      {loading ? (
        <div className="crud-empty">Loading your {title.toLowerCase()}â€¦</div>
      ) : items.length === 0 ? (
        <div className="crud-empty">
          <span>âœ³</span>
          <h2>No {title.toLowerCase()} yet</h2>
          <p>Add the first record to get started.</p>
        </div>
      ) : (
        <div className="crud-list">
          {items.map((item) => (
            <article key={item.id} className="crud-row">
              {(resource === "designs" || resource === "packages") &&
              (item.thumbnail_url || item.image_url) ? (
                <Image
                  src={String(item.thumbnail_url || item.image_url || "")}
                  alt=""
                  width={200}
                  height={160}
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
              ) : null}
              <div className="crud-row-copy">
                <b>
                  {String(
                    item.title ||
                      item.name ||
                      item.question ||
                      item.date ||
                      "Record",
                  )}
                </b>
                <small>
                  {String(
                    item.short_description ||
                      item.text ||
                      item.answer ||
                      item.reason ||
                      item.status ||
                      item.price_type ||
                      "",
                  )}
                </small>
              </div>
              <span className="crud-state">
                {String(
                  item.status ||
                    (item.is_visible === false
                      ? "Hidden"
                      : item.is_visible === true
                        ? "Visible"
                        : ""),
                )}
              </span>
              {resource === "designs" && (
                <a
                  className="crud-image-link"
                  href={`/admin/designs/${item.id}`}
                >
                  Images
                </a>
              )}
              <button onClick={() => edit(item)} aria-label="Edit record">
                Edit
              </button>
              <button
                className="delete-button"
                onClick={() => void remove(item)}
                aria-label="Delete record"
              >
                <Trash2 size={15} />
              </button>
            </article>
          ))}
        </div>
      )}
      {open && (
        <div
          className="crud-overlay"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <form className="crud-dialog" onSubmit={save}>
            <header>
              <div>
                <span className="eyebrow">
                  {editing ? "REFINE THE DETAILS" : "ADD SOMETHING LOVELY"}
                </span>
                <h2>
                  {editing ? "Edit" : "New"}{" "}
                  {title.replace(/s$/i, "").toLowerCase()}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X />
              </button>
            </header>
            <div className="crud-fields">
              {fields[resource].map(renderField)}
            </div>
            {message && <p className="crud-message">{message}</p>}
            <footer>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </button>
              <button className="button button-dark" disabled={saving}>
                {saving ? (
                  "Savingâ€¦"
                ) : (
                  <>
                    <Save size={14} /> Save changes
                  </>
                )}
              </button>
            </footer>
          </form>
        </div>
      )}
    </section>
  );
}
