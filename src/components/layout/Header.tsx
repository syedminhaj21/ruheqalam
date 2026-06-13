import { createClient, isStudioAdmin } from "@/lib/supabase/server";
import { getAppSettings } from "@/lib/settings";
import { HeaderClient } from "@/components/layout/HeaderClient";

export async function Header() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const settings = await getAppSettings();
  const isAdmin = isStudioAdmin(data.user ?? null);

  return (
    <HeaderClient
      isAdmin={isAdmin}
      showLocaleSelector={settings.localization.show_selector}
    />
  );
}
