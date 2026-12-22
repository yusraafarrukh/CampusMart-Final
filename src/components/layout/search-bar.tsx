"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { formatPriceCents } from "@/lib/format";

interface ProductSuggestion {
  id: string;
  title: string;
  imageUrl: string;
  priceCents: number;
}

/**
 * Header search box with URL-synced query behaviour (M1.6) plus live product
 * suggestions from GET /api/products?q=&limit=5, debounced ~300ms client-side
 * and fully keyboard accessible (combobox pattern with aria-activedescendant).
 */
export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";

  const [value, setValue] = useState(currentQuery);
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listboxId = "header-search-suggestions";

  useEffect(() => {
    setValue(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (suggestTimerRef.current) clearTimeout(suggestTimerRef.current);
    };
  }, []);

  function closeSuggestions() {
    setSuggestionsOpen(false);
    setActiveIndex(-1);
  }

  function selectSuggestion(productId: string) {
    closeSuggestions();
    setValue("");
    router.push(`/products/${productId}`);
  }

  function requestSuggestions(query: string) {
    if (suggestTimerRef.current) clearTimeout(suggestTimerRef.current);
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      return;
    }
    suggestTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=5`,
          { headers: { Accept: "application/json" } },
        );
        if (!res.ok) {
          setSuggestions([]);
          return;
        }
        const json = (await res.json()) as {
          ok: boolean;
          data?: Array<{
            id: string;
            title: string;
            imageUrl: string;
            priceCents: number;
          }>;
        };
        const items = json.ok && Array.isArray(json.data) ? json.data : [];
        setSuggestions(
          items.map((item) => ({
            id: item.id,
            title: item.title,
            imageUrl: item.imageUrl,
            priceCents: item.priceCents,
          })),
        );
        setSuggestionsOpen(items.length > 0);
        setActiveIndex(-1);
      } catch {
        setSuggestions([]);
        setSuggestionsOpen(false);
      }
    }, 300);
  }

  function navigateWithQuery(nextQuery: string, isReplace: boolean) {
    const params = new URLSearchParams(
      pathname === "/products" ? searchParams.toString() : "",
    );
    const trimmed = nextQuery.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    params.delete("page");
    params.delete("cursor");

    const qs = params.toString();
    const target = qs ? `/products?${qs}` : "/products";
    if (isReplace) {
      router.replace(target, { scroll: false });
    } else {
      router.push(target);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    setValue(next);
    requestSuggestions(next);

    if (timerRef.current) clearTimeout(timerRef.current);
    if (pathname === "/products") {
      timerRef.current = setTimeout(() => {
        navigateWithQuery(next, true);
      }, 320);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!suggestionsOpen || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      const pick = suggestions[activeIndex];
      if (pick) selectSuggestion(pick.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeSuggestions();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    closeSuggestions();
    if (timerRef.current) clearTimeout(timerRef.current);
    navigateWithQuery(value, false);
  }

  function handleClear() {
    setValue("");
    setSuggestions([]);
    closeSuggestions();
    if (timerRef.current) clearTimeout(timerRef.current);
    if (suggestTimerRef.current) clearTimeout(suggestTimerRef.current);
    if (pathname === "/products") {
      navigateWithQuery("", true);
    }
  }

  const activeId =
    activeIndex >= 0 && suggestions[activeIndex]
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search marketplace products"
      className={className}
    >
      <div className="relative flex items-center">        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-subtle"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            // Allow click events on options to fire before the list unmounts.
            setTimeout(closeSuggestions, 120);
          }}
          placeholder="Search textbooks, tech, hoodies..."
          aria-label="Search products"
          role="combobox"
          aria-expanded={suggestionsOpen}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-activedescendant={activeId}
          autoComplete="off"
          className="w-full h-11 rounded-control border border-subtle-strong bg-surface-muted pl-10 pr-9 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:bg-surface focus:border-brand-500"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="cm-tap absolute right-1.5 flex items-center justify-center rounded-control text-ink-subtle transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        {suggestionsOpen && suggestions.length > 0 && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Product suggestions"
            className="absolute top-[calc(100%+0.5rem)] left-0 right-0 z-40 max-h-80 overflow-auto rounded-card border border-subtle bg-surface shadow-pop"
          >
            {suggestions.map((item, index) => (
              <li
                key={item.id}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectSuggestion(item.id);
                }}
                className={`flex min-h-[44px] items-center gap-3 px-3 py-2 cursor-pointer ${
                  index === activeIndex ? "bg-brand-50" : "bg-surface"
                }`}
              >
                <Image
                  src={item.imageUrl}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-control bg-surface-muted object-cover shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">
                    {item.title}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-ink-muted">
                  {formatPriceCents(item.priceCents)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}
