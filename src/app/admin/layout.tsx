import { AdminShell } from "@/components/admin-shell";
import { getSettings } from "@/lib/settings";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();
  return (
    <AdminShell businessName={settings.businessName}>{children}</AdminShell>
  );
}
