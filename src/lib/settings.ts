import { sqlRead, sqlWrite } from "@/lib/db";

export type LocalizationSettings = {
  show_selector: boolean;
  default_lang: "en" | "ar";
};

export type AppSettings = {
  localization: LocalizationSettings;
};

const defaultLocalizationSettings: LocalizationSettings = {
  show_selector: true,
  default_lang: "en",
};

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const rows = await sqlRead<{ value: Record<string, any> }[]>`
      SELECT value FROM ruheqalam.app_settings
      WHERE key = 'localization'
      LIMIT 1
    `;

    if (rows[0]?.value) {
      return {
        localization: {
          show_selector: Boolean(rows[0].value.show_selector ?? true),
          default_lang: (rows[0].value.default_lang ?? "en") as "en" | "ar",
        },
      };
    }
  } catch (err) {
    console.error("[settings] fetch failed", err);
  }

  return {
    localization: defaultLocalizationSettings,
  };
}

export async function setLocalizationSettings(
  settings: Partial<LocalizationSettings>,
): Promise<void> {
  const current = await getAppSettings();
  const updated = {
    ...current.localization,
    ...settings,
  };

  await sqlWrite`
    INSERT INTO ruheqalam.app_settings (key, value, updated_at)
    VALUES ('localization', ${JSON.stringify(updated)}, now())
    ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value,
          updated_at = EXCLUDED.updated_at
  `;
}

