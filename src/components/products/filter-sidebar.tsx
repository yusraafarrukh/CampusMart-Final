"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, SlidersHorizontal, X } from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
  path: string;
}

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
        <label htmlFor="filter-sort" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
          Sort by
        </label>
        <select
          id="filter-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
        >
          <option value="newest">Newest arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="title_asc">Title: A to Z</option>
          <option value="popular">Popular listings</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-category" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
          Category
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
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
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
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
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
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
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        In stock only
      </label>

      <div className="flex flex-col gap-2 pt-2">
        <button
          type="submit"
          className="w-full h-9 rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="w-full h-9 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Reset
        </button>
      </div>
    </form>
  );

  return (
    <>
      {/* Mobile drawer trigger */}
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters &amp; Sort
        </button>
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <Filter className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Filter listings</h2>
          </div>
          {formContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full p-5 shadow-xl overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">Filters &amp; Sort</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {formContent}
          </div>
        </div>
      )}
    </>
  );
}
