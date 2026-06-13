"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type AuthState = {
  success: boolean;
  message: string;
};

export function StudioLoginForm() {
  const [state, setState] = useState<AuthState>({ success: false, message: "" });
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setState({ success: false, message: "" });

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      // Send credentials as JSON (more secure than FormData)
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // CSRF token if you implement one
        },
        credentials: "include", // Include cookies for session
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setState({ success: true, message: data.message });
        // Delay redirect slightly to show success message
        setTimeout(() => {
          router.refresh();
        }, 500);
      } else {
        setState({ success: false, message: data.message });
      }
    } catch (error) {
      setState({
        success: false,
        message: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-brand-gold/20 bg-oatmeal-muted p-8 shadow-sm">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-brand-bronze">Studio login</h1>
        <p className="text-sm text-brand-taupe">
          Sign in with your Supabase admin credentials to access the Ruheqalam studio portal.
        </p>
      </div>

      <form
        className="mt-8 space-y-5"
        onSubmit={handleSubmit}
      >
        <label className="block text-sm text-brand-taupe">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-2 min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-4 text-brand-bronze"
          />
        </label>

        <label className="block text-sm text-brand-taupe">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className="mt-2 min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-4 text-brand-bronze"
          />
        </label>

        {state.message ? (
          <p className={state.success ? "text-green-800" : "text-red-700"}>{state.message}</p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="min-h-[48px] w-full rounded-lg bg-brand-gold px-6 py-3 text-sm font-medium text-white transition hover:bg-brand-bronze disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}
