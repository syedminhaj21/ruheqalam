"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";

type EnquiryDrawerProps = {
  open: boolean;
  onClose: () => void;
  artPieceId: string;
  artPieceTitle: string;
};

export function EnquiryDrawer({
  open,
  onClose,
  artPieceId,
  artPieceTitle,
}: EnquiryDrawerProps) {
  const t = useTranslations("art");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex" role="dialog" aria-modal="true">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="relative ms-auto flex h-full w-full max-w-md flex-col bg-oatmeal-muted shadow-2xl sm:max-w-lg"
      >
        <div className="flex items-center justify-between border-b border-brand-gold/20 px-4 py-3">
          <h2 className="text-lg font-semibold">{t("enquire")}</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] min-w-[48px] rounded-lg px-2 py-1 text-brand-taupe hover:bg-cream-light"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <EnquiryForm
            artPieceId={artPieceId}
            artPieceTitle={artPieceTitle}
            compact
          />
        </div>
      </div>
    </div>
  );
}
