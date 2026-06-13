"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type AuthActionResponse = {
  success: boolean;
  message: string;
};

export async function signIn(
  _prev: AuthActionResponse,
  formData: FormData,
): Promise<AuthActionResponse> {
  const parsed = signInSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { success: false, message: "Fill in a valid email and password." };
  }

  const supabase = await createClient();
  const result = await supabase.auth.signInWithPassword(parsed.data);

  if (result.error || !result.data.session) {
    return {
      success: false,
      message: result.error?.message ?? "Unable to sign in. Check your credentials.",
    };
  }

  return { success: true, message: "Signed in successfully." };
}

export async function signOut(): Promise<AuthActionResponse> {
  const supabase = await createClient();
  const result = await supabase.auth.signOut();

  if (result.error) {
    return { success: false, message: result.error.message };
  }

  return { success: true, message: "Signed out successfully." };
}
