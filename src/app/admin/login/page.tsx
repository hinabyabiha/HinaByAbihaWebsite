import { getSettings } from "@/lib/settings";
import { LoginForm } from "./login-form";

export default async function AdminLoginPage() {
  const settings = await getSettings();
  return (
    <LoginForm
      businessName={settings.businessName}
    />
  );
}
