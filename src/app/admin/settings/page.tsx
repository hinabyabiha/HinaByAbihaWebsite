import { getSettings } from "@/lib/settings";
import { SettingsEditor } from "@/components/settings-editor";
import Link from "next/link";
export default async function AdminSettings() {
  return (
    <div className="admin-content">
      <div className="admin-title">
        <div>
          <span className="eyebrow">THE DETAILS THAT MAKE IT YOURS</span>
          <h1>Profile & site settings</h1>
          <p>One thoughtful edit updates your details across the site.</p>
        </div>
        <Link className="button button-outline" href="/">
          View live site ↗
        </Link>
      </div>
      <SettingsEditor settings={await getSettings()} />
    </div>
  );
}
