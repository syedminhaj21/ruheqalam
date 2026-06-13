"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { searchArtPieces } from "@/actions/search";
import { useDebounce } from "@/hooks/useDebounce";
import type { SearchResult } from "@/types/database";

export function SearchAutocomplete() {
  const t = useTranslations("search");
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debouncedQuery.length < 1) {
      setResults([]);
      return;
    }

    startTransition(async () => {
      const data = await searchArtPieces(debouncedQuery);
      setResults(data);
      setOpen(true);
    });
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query && setOpen(true)}
        placeholder={t("placeholder")}
        className="min-h-[48px] w-full rounded-lg border border-brand-gold/30 bg-cream-light px-3 py-2 text-sm text-brand-bronze outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold"
        aria-autocomplete="list"
        aria-expanded={open}
      />
      {open && debouncedQuery.length > 0 && (
        <ul
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-64 overflow-auto rounded-lg border border-brand-gold/20 bg-oatmeal-muted shadow-lg"
          role="listbox"
        >
          {results.length === 0 && !isPending ? (
            <li className="px-3 py-2 text-sm text-brand-taupe">{t("noResults")}</li>
          ) : (
            results.map((item) => (
              <li key={item.id} role="option">
                <Link
                  href={`/${locale}/art/${item.id}`}
                  className="block px-3 py-2 text-sm hover:bg-cream-light"
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <span className="font-medium">{item.title}</span>
                  {item.tags.length > 0 && (
                    <span className="ms-2 text-xs text-brand-taupe">
                      {item.tags.slice(0, 3).join(", ")}
                    </span>
                  )}
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
