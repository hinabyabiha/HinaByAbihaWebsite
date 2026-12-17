import { InquiryManager } from "@/components/inquiry-manager";
import { requireAdmin } from "@/lib/require-admin";
export default async function InquiriesPage() {
  await requireAdmin();
  return (
    <div className="admin-content">
      <div className="admin-title">
        <div>
          <span className="eyebrow">THE NEXT LOVELY MOMENT</span>
          <h1>Inquiries</h1>
          <p>Bookings and quote requests from your website.</p>
        </div>
      </div>
      <InquiryManager />
    </div>
  );
}
