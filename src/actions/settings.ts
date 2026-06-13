"use server";

import { z } from "zod";
import { setLocalizationSettings } from "@/lib/settings";

export type LocaleSettingsActionResult = {
  success: boolean;
  message: string;
};

export async function updateLocalizationSettings(
  _prev: LocaleSettingsActionResult,
  formData: FormData,
): Promise<LocaleSettingsActionResult> {
  const parsed = z
    .object({
      show_selector: z.enum(["true", "false"]),
    })
    .safeParse({
      show_selector: String(formData.get("show_selector") ?? "true"),
    });

  if (!parsed.success) {
    return { success: false, message: "Invalid localization settings." };
  }

  try {
    await setLocalizationSettings({
      show_selector: parsed.data.show_selector === "true",
    });

    return {
      success: true,
      message: "Localization settings updated successfully.",
    };
  } catch (err) {
    console.error("[settings] update failed", err);
    return {
      success: false,
      message: "Could not update localization settings.",
    };
  }
}
