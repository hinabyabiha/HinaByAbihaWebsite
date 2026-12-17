import Link from "next/link";
import { notFound } from "next/navigation";
import { CrudManager } from "@/components/crud-manager";
import type { AdminResource } from "@/lib/admin-resource";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { requireAdmin } from "@/lib/require-admin";
const sections: Record<
  string,
  { title: string; intro: string; resource: AdminResource }
> = {
  designs: {
    title: "Designs",
    intro: "Add, edit and publish the work you're proud to share.",
    resource: "designs",
  },
  packages: {
    title: "Packages",
    intro: "Set your services, prices and what appears on your site.",
    resource: "packages",
  },
  availability: {
    title: "Availability",
    intro: "Block holidays and dates when you are fully booked.",
    resource: "blocked_dates",
  },
  categories: {
    title: "Categories",
    intro: "Keep your gallery organised and easy to explore.",
    resource: "categories",
  },
  testimonials: {
    title: "Testimonials",
    intro: "Share kind words from real customers, with permission.",
    resource: "testimonials",
  },
  faqs: {
    title: "Frequently asked questions",
    intro: "Answer common questions before clients need to ask.",
    resource: "faqs",
  },
};
export default async function AdminSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  await requireAdmin();
  const { section } = await params;
  const config = sections[section];
  if (!config) notFound();
  let availability = { bookings: [], blockedDates: [] } as {
    bookings: {
      id: string;
      name: string;
      phone: string;
      occasion: string | null;
      preferred_date: string;
      package_name_snapshot: string | null;
      location: string | null;
    }[];
    blockedDates: { date: string; reason: string | null }[];
  };
  if (section === "availability") {
    const db = getAdminSupabase();
    if (db) {
      const from = new Date();
      from.setDate(1);
      from.setMonth(from.getMonth() - 1);
      const to = new Date(from);
      to.setMonth(to.getMonth() + 19);
      const start = from.toISOString().slice(0, 10);
      const end = to.toISOString().slice(0, 10);
      const [bookings, blockedDates] = await Promise.all([
        db
          .from("inquiries")
          .select(
            "id,name,phone,occasion,preferred_date,package_name_snapshot,location",
          )
          .eq("status", "confirmed")
          .gte("preferred_date", start)
          .lte("preferred_date", end)
          .order("preferred_date"),
        db
          .from("blocked_dates")
          .select("date,reason")
          .gte("date", start)
          .lte("date", end)
          .order("date"),
      ]);
      availability = {
        bookings: bookings.data || [],
        blockedDates: blockedDates.data || [],
      };
    }
  }
  return (
    <div className="admin-content">
      <div className="admin-title">
        <div>
          <span className="eyebrow">YOUR STUDIO</span>
          <h1>{config.title}</h1>
          <p>{config.intro}</p>
        </div>
        {section === "packages" && (
          <Link className="button button-outline" href="/admin/addons">
            Manage add-ons 
          </Link>
        )}
      </div>
      {section === "availability" && <AvailabilityCalendar {...availability} />}
      <CrudManager resource={config.resource} title={config.title} />
    </div>
  );
}
