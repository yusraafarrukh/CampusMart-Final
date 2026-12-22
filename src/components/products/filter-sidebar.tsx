"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, SlidersHorizontal, X } from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
  path: string;
}

const CONTROL_CLASS =
  "w-full h-11 rounded-control border border-subtle-strong bg-surface px-3 text-sm text-ink";

export function FilterSidebar({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [min, setMin] = useState(searchParams.get("min") ?? "");
  const [max, setMax] = useState(searchParams.get("max") ?? "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "1");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault();
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (min.trim()) params.set("min", min.trim());
    if (max.trim()) params.set("max", max.trim());
    if (inStock) params.set("inStock", "1");
    if (sort && sort !== "newest") params.set("sort", sort);

    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
    setDrawerOpen(false);
  }

  function resetFilters() {
    setCategory("");
    setMin("");
    setMax("");
    setInStock(false);
    setSort("newest");
    const q = searchParams.get("q");
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
    setDrawerOpen(false);
  }

  const formContent = (
    <form onSubmit={applyFilters} className="space-y-5">
      <div>
        <label
          htmlFor="filter-sort"
          className="mb-2 block text-xs font-semibold tracking-wider text-ink-muted uppercase"
        >
          Sort by
        </label>
        <select
          id="filter-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={CONTROL_CLASS}
        >
          <option value="newest">Newest arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="title_asc">Title: A to Z</option>
          <option value="popular">Popular listings</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-category"
          className="mb-2 block text-xs font-semibold tracking-wider text-ink-muted uppercase"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={CONTROL_CLASS}
        >
          <option value="">All categories</option>
          {categories.map((cat) => {
            const depth = cat.path.split("/").length - 1;
            const prefix = depth > 0 ? `${"— ".repeat(depth)}` : "";
            return (
              <option key={cat.id} value={cat.path}>
                {prefix}
                {cat.name}
              </option>
            );
          })}
        </select>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold tracking-wider text-ink-muted uppercase">
          Price range ($)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min" className="sr-only">
              Minimum price
            </label>
            <input
              id="filter-min"
              type="number"
              min="0"
              step="0.01"
              placeholder="Min"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              className={CONTROL_CLASS}
            />
          </div>
          <div>
            <label htmlFor="filter-max" className="sr-only">
              Maximum price
            </label>
            <input
              id="filter-max"
              type="number"
              min="0"
              step="0.01"
              placeholder="Max"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              className={CONTROL_CLASS}
            />
          </div>
        </div>
      </div>

      <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-ink-muted cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="h-4 w-4 rounded border-subtle-strong text-brand-600"
        />
        In stock only
      </label>

      <div className="flex flex-col gap-2 pt-2">
        <button
          type="submit"
          className="h-11 w-full rounded-control bg-brand-600 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700 cursor-pointer"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="h-11 w-full rounded-control border border-subtle-strong bg-surface text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
        >
          Reset
        </button>
      </div>
    </form>
  );

  return (
    <>
      {/* Mobile drawer trigger */}
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="cm-tap inline-flex items-center gap-2 rounded-control border border-subtle-strong bg-surface px-4 text-sm font-medium text-ink-muted shadow-card transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters &amp; Sort
        </button>
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-panel border border-subtle bg-surface p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2 border-b border-subtle pb-3">
            <Filter className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-ink">Filter listings</h2>
          </div>
          {formContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Filters and sort">
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-surface p-5 shadow-pop">
            <div className="mb-4 flex items-center justify-between border-b border-subtle pb-3">
              <h2 className="text-base font-bold text-ink">Filters &amp; Sort</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="cm-tap flex items-center justify-center rounded-control text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {formContent}
          </div>
        </div>
      )}
    </>
  );
}
