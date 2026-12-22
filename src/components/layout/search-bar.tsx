"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

/**
 * Debounced search input using useRouter and useSearchParams.
 * Updates the URL query string with router.replace() to avoid polluting browser history
 * on every keystroke (M1.6).
 */
export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";

  const [value, setValue] = useState(currentQuery);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setValue(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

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

    if (timerRef.current) clearTimeout(timerRef.current);
    if (pathname === "/products") {
      timerRef.current = setTimeout(() => {
        navigateWithQuery(next, true);
      }, 320);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    navigateWithQuery(value, false);
  }

  function handleClear() {
    setValue("");
    if (timerRef.current) clearTimeout(timerRef.current);
    if (pathname === "/products") {
      navigateWithQuery("", true);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search marketplace products"
      className={className}
    >
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          value={value}
          onChange={handleChange}
          placeholder="Search textbooks, tech, hoodies..."
          aria-label="Search products"
          className="w-full h-9 rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 transition-colors"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
