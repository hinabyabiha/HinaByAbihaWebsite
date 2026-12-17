import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/require-admin";
export default async function AdminDashboard() {
  await requireAdmin();
  const db = getAdminSupabase();
  const settings = await getSettings();
  let inquiries: {
    id: string;
    name: string;
    type: string;
    occasion: string | null;
    status: string;
    created_at: string;
  }[] = [];
  let total = 0;
  let newRequests = 0;
  let bookingsThisWeek = 0;
  if (db) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    const [recent, count, newCount, bookingCount] = await Promise.all([
      db
        .from("inquiries")
        .select("id,name,type,occasion,status,created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      db.from("designs").select("id", { count: "exact", head: true }),
      db
        .from("inquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      db
        .from("inquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", "confirmed")
        .gte("preferred_date", start.toISOString().slice(0, 10))
        .lte("preferred_date", end.toISOString().slice(0, 10)),
    ]);
    inquiries = recent.data || [];
    total = count.count || 0;
    newRequests = newCount.count || 0;
    bookingsThisWeek = bookingCount.count || 0;
  }
  return (
    <div className="admin-content">
      <div className="admin-title">
        <div>
          <span className="eyebrow">YOUR STUDIO, AT A GLANCE</span>
          <h1>Good day, {settings.artistName}.</h1>
          <p>Here&apos;s what&apos;s happening with your little corner of the world.</p>
        </div>
        <Link className="button button-dark" href="/admin/settings">
          Edit your site <span></span>
        </Link>
      </div>
      <div className="admin-stats">
        <Link href="/admin/inquiries">
          <span>NEW REQUESTS</span>
          <b>{newRequests}</b>
          <small>See all inquiries </small>
        </Link>
        <Link href="/admin/availability">
          <span>THIS WEEK</span>
          <b>{bookingsThisWeek}</b>
          <small>Manage availability </small>
        </Link>
        <Link href="/admin/designs">
          <span>DESIGNS</span>
          <b>{total}</b>
          <small>Manage your gallery </small>
        </Link>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-head">
          <h2>Recent requests</h2>
          <Link href="/admin/inquiries">View all </Link>
        </div>
        {inquiries.length ? (
          inquiries.map((i) => (
            <article className="inquiry-row" key={i.id}>
              <span className="inquiry-dot" />
              <div>
                <b>{i.name}</b>
                <small>
                  {i.type} / {i.occasion || "Occasion to discuss"}
                </small>
              </div>
              <span>{new Date(i.created_at).toLocaleDateString()}</span>
              <span className={`status ${i.status}`}>{i.status}</span>
            </article>
          ))
        ) : (
          <div className="admin-empty">
            <span>+</span>
            <h3>Your next lovely request will appear here.</h3>
            <p>
              When someone sends an appointment request, you&apos;ll find it here.
            </p>
            <Link href="/admin/settings">Finish setting up your studio </Link>
          </div>
        )}
      </section>
      <div className="admin-quick">
        <Link href="/admin/designs">+ Add a design</Link>
        <Link href="/admin/packages">+ Edit your packages</Link>
        <Link href="/admin/settings">+ Update your story</Link>
      </div>
    </div>
  );
}
