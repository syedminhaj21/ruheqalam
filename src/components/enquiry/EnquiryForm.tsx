"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { submitEnquiry, type EnquiryFormState } from "@/actions/enquiry";

const initialState: EnquiryFormState = {
  success: false,
  message: "",
};

type EnquiryFormProps = {
  artPieceId?: string | null;
  artPieceTitle?: string | null;
  compact?: boolean;
};

export function EnquiryForm({ artPieceId, artPieceTitle, compact }: EnquiryFormProps) {
  const t = useTranslations("enquiry");
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState);

  const title = artPieceTitle
    ? t("contextTitle", { title: artPieceTitle })
    : t("generalTitle");

  return (
    <form action={formAction} className="space-y-4">
      {!compact && (
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-brand-taupe">{t("subtitle")}</p>
        </div>
      )}

      {artPieceId ? <input type="hidden" name="artPieceId" value={artPieceId} /> : null}

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          {t("name")}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          minLength={2}
          className="min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2 text-sm outline-none focus:border-brand-gold"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          {t("email")}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2 text-sm outline-none focus:border-brand-gold"
        />
      </div>

      <div>
        <label htmlFor="message" className="mb-1 block text-sm font-medium">
          {t("message")}
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          rows={compact ? 4 : 6}
          className="w-full resize-y rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2 text-sm outline-none focus:border-brand-gold"
        />
      </div>

      {state.message ? (
        <p
          role="status"
          className={`text-sm ${state.success ? "text-green-800" : "text-red-700"}`}
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="min-h-[48px] w-full rounded-lg bg-brand-gold px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 lg:w-auto"
      >
        {pending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
