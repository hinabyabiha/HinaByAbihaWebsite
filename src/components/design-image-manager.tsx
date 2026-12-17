"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
type ImageRow = {
  id: string;
  url: string;
  storage_path: string | null;
  alt_text: string;
  sort_order: number;
};
export function DesignImageManager({
  designId,
  title,
}: {
  designId: string;
  title: string;
}) {
  const [items, setItems] = useState<ImageRow[]>([]),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/designs/images?design_id=${designId}`);
    const body = await res.json();
    if (res.ok) setItems(body.items || []);
    else setMessage(body.error || "Could not load images");
  }, [designId]);
  useEffect(() => {
    // Loading applies state only after the network request resolves; the lint rule cannot follow this async boundary.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);
  async function add(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Choose an image under 5 MB.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const bitmap = await createImageBitmap(file),
        scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height)),
        canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas
        .getContext("2d")
        ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (x) =>
            x ? resolve(x) : reject(new Error("Image compression failed")),
          "image/webp",
          0.82,
        ),
      );
      const fd = new FormData();
      fd.append(
        "file",
        new File([blob], "design.webp", { type: "image/webp" }),
      );
      fd.append("folder", `designs/${designId}`);
      const upload = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        }),
        uploaded = await upload.json();
      if (!upload.ok) throw new Error(uploaded.error || "Upload failed");
      const save = await fetch("/api/admin/designs/images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            design_id: designId,
            url: uploaded.url,
            storage_path: uploaded.path,
            alt_text: title,
            sort_order: items.length,
          }),
        }),
        saved = await save.json();
      if (!save.ok) throw new Error(saved.error || "Could not attach image");
      await load();
      setMessage("Image added.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not add image");
    } finally {
      setBusy(false);
    }
  }
  async function addMany(files: File[]) {
    for (const file of files) await add(file);
  }
  async function move(index: number, dir: -1 | 1) {
    const copy = [...items],
      target = index + dir;
    if (target < 0 || target >= copy.length) return;
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setItems(copy);
    for (let i = 0; i < copy.length; i++)
      await fetch("/api/admin/designs/images", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: copy[i].id, sort_order: i }),
      });
  }
  async function editAlt(item: ImageRow) {
    const alt = prompt(
      "Describe this image for screen readers",
      item.alt_text || title,
    );
    if (alt === null) return;
    const res = await fetch("/api/admin/designs/images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, alt_text: alt }),
    });
    if (!res.ok) {
      setMessage("Could not save image description.");
      return;
    }
    await load();
  }
  async function remove(item: ImageRow) {
    if (!confirm("Remove this image from the design?")) return;
    const res = await fetch(`/api/admin/designs/images?id=${item.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setMessage("Could not remove this image.");
      return;
    }
    await load();
  }
  return (
    <section className="design-image-manager">
      <div className="crud-toolbar">
        <div>
          <span className="eyebrow">DESIGN PHOTOGRAPHS</span>
          <p>{items.length} images / images are compressed before upload</p>
        </div>
        <label className="button button-dark">
          <ImagePlus size={15} />
          {busy ? "Uploading..." : "Add images"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => {
              void addMany(Array.from(e.target.files || []));
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {message && (
        <p role="status" className="crud-message">
          {message}
        </p>
      )}
      {items.length === 0 ? (
        <div className="crud-empty">
          <h2>No extra images yet</h2>
          <p>
            The cover image appears on the public page; upload gallery images
            here.
          </p>
        </div>
      ) : (
        <div className="design-image-list">
          {items.map((item, i) => (
            <article key={item.id}>
              <Image
                src={item.url}
                alt={item.alt_text || title}
                width={200}
                height={160}
              />
              <div>
                <b>{item.alt_text || title}</b>
                <small>Image {i + 1}</small>
                <button
                  type="button"
                  className="alt-edit"
                  onClick={() => void editAlt(item)}
                >
                  Edit alt text
                </button>
              </div>
              <button
                onClick={() => void move(i, -1)}
                disabled={i === 0}
                aria-label="Move image up"
              >
                <ArrowUp size={15} />
              </button>
              <button
                onClick={() => void move(i, 1)}
                disabled={i === items.length - 1}
                aria-label="Move image down"
              >
                <ArrowDown size={15} />
              </button>
              <button
                className="delete-button"
                onClick={() => void remove(item)}
                aria-label="Delete image"
              >
                <Trash2 size={15} />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
