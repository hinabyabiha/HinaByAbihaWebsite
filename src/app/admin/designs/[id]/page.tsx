import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { DesignImageManager } from "@/components/design-image-manager";
import { requireAdmin } from "@/lib/require-admin";
export default async function ManageDesignImages({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const db = getAdminSupabase();
  if (!db) notFound();
  const { data } = await db
    .from("designs")
    .select("id,title")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  return (
    <div className="admin-content">
      <div className="admin-title">
        <div>
          <span className="eyebrow">DESIGN GALLERY</span>
          <h1>{data.title}</h1>
          <p>Upload, remove and reorder photographs for this design.</p>
        </div>
        <Link className="button button-outline" href="/admin/designs">
          Back to designs
        </Link>
      </div>
      <DesignImageManager designId={id} title={data.title} />
    </div>
  );
}
