"use client";

import { useEffect, startTransition, useRef, useState } from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { updateLocalizationSettings } from "@/actions/settings";

type Props = { enabled: boolean; compact?: boolean };

export function StudioLocalizationToggle({ enabled, compact = false }: Props) {
  const [state, action, pending] = useActionState(updateLocalizationSettings, {
    success: false,
    message: "",
  });
  const router = useRouter();

  const [localEnabled, setLocalEnabled] = useState(enabled);
  const [messageVisible, setMessageVisible] = useState(false);
  const lastRequested = useRef<{ pending: boolean; desired?: boolean }>({ pending: false });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // keep local state in sync when prop changes from server renders
    setLocalEnabled(enabled);
  }, [enabled]);

  useEffect(() => {
    if (!lastRequested.current.pending) return;

    if (state.success) {
      lastRequested.current.pending = false;
      router.refresh();
    } else if (state.message && !state.success) {
      // revert optimistic change on failure
      if (typeof lastRequested.current.desired === "boolean") {
        setLocalEnabled(!lastRequested.current.desired);
      }
      lastRequested.current.pending = false;
    }
  }, [state.success, state.message, router]);

  useEffect(() => {
    if (!state.message) {
      setMessageVisible(false);
      return;
    }

    setMessageVisible(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setMessageVisible(false);
    }, 4000);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [state.message]);

  const doToggle = () => {
    const desired = !localEnabled;
    setLocalEnabled(desired);
    lastRequested.current = { pending: true, desired };
    const formData = new FormData();
    formData.set("show_selector", String(desired));
    startTransition(() => action(formData));
  };

  const content = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-sm font-semibold text-brand-bronze">Localization header toggle</p>
          <div className="relative inline-flex group">
            <button
              type="button"
              aria-label="Localization info"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-brand-gold/30 bg-white text-xs font-semibold text-brand-bronze shadow-sm"
            >
              i
            </button>
            <div className="pointer-events-none absolute left-1/2 top-full z-10 hidden w-72 -translate-x-1/2 rounded-2xl border border-brand-gold/20 bg-white p-3 text-xs leading-5 text-brand-taupe shadow-xl group-hover:block">
              Toggle to display the multilingual language selector (English/Arabic) in the public header. When turned off, the site defaults entirely to English.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={doToggle}
          disabled={pending}
          className={`inline-flex items-center gap-3 rounded-full border px-3 py-2 text-sm font-semibold transition ${
            localEnabled
              ? "border-brand-gold bg-brand-gold/10 text-brand-bronze"
              : "border-brand-taupe bg-white text-brand-taupe"
          }`}
        >
          <span className="inline-flex h-5 w-10 items-center rounded-full border border-brand-gold/40 bg-white p-1 transition-colors">
            <span
              className={`block h-3 w-3 rounded-full bg-brand-gold transition-transform ${
                localEnabled ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </span>
          <span>{localEnabled ? "Enabled" : "Disabled"}</span>
        </button>
      </div>
      {messageVisible && state.message ? (
        <p className={`mt-4 text-sm ${state.success ? "text-green-800" : "text-red-700"}`}>
          {state.message}
        </p>
      ) : null}
    </>
  );

  if (compact) {
    return <div>{content}</div>;
  }

  return <div className="rounded-3xl border border-brand-gold/20 bg-oatmeal-muted p-6">{content}</div>;
}
