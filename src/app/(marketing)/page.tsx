import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Dumbbell,
  Home,
  PenTool,
  ShieldCheck,
  Shirt,
  Sparkles,
  Store,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { getHomePageData } from "@/lib/queries/marketplace";
import { ProductCard } from "@/components/products/product-card";

export const revalidate = 60;

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  books: <BookOpen className="h-5 w-5" aria-hidden="true" />,
  electronics: <Cpu className="h-5 w-5" aria-hidden="true" />,
  stationery: <PenTool className="h-5 w-5" aria-hidden="true" />,
  apparel: <Shirt className="h-5 w-5" aria-hidden="true" />,
  "dorm-living": <Home className="h-5 w-5" aria-hidden="true" />,
  sports: <Dumbbell className="h-5 w-5" aria-hidden="true" />,
  services: <Wrench className="h-5 w-5" aria-hidden="true" />,
};

export default async function HomePage() {
  const { featuredProducts, recentProducts, topCategories, popularVendors, stats } =
    await getHomePageData();

  return (
    <div className="space-y-16 pb-10">
      {/* Hero section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-hero via-brand-900 to-hero/90 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.22),transparent_48%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-400/15 px-3 py-1 text-xs font-semibold text-brand-100">
                <Sparkles className="h-3.5 w-3.5 text-accent-300" aria-hidden="true" />
                Trusted university marketplace
              </div>
              <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl">
                Buy, reserve &amp; sell across campus{" "}
                <span className="text-accent-300">in seconds.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Discover affordable second-hand textbooks, electronics, society merch, and campus
                services from verified student shops — with live stock updates and safe atomic
                reservations.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/products"
                  className="inline-flex h-12 items-center gap-2 rounded-control bg-accent-500 px-5 text-sm font-semibold text-ink shadow-card transition-colors hover:bg-accent-400"
                >
                  Explore catalogue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/register?type=vendor"
                  className="inline-flex h-12 items-center gap-2 rounded-control border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Open a storefront
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-accent-400" aria-hidden="true" />
                  Verified campus vendors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-warning-300" aria-hidden="true" />
                  Atomic reservation safety
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[10/7] w-full overflow-hidden rounded-panel border border-white/15 shadow-pop">
                <Image
                  src="/images/hero-campus.svg"
                  alt="CampusMart multi-vendor marketplace preview showing verified student listings"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Real database stats strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Published listings", value: stats.totalProducts.toLocaleString() },
              { label: "Approved vendors", value: stats.totalVendors.toLocaleString() },
              { label: "Orders completed & tracked", value: stats.totalOrders.toLocaleString() },
              { label: "Campus members", value: stats.totalUsers.toLocaleString() },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-card border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm"
              >
                <p className="text-2xl font-extrabold text-white sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Browse by department
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
              Featured categories
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800 whitespace-nowrap"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {topCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.path}`}
              className="group rounded-card border border-subtle bg-surface p-5 shadow-card transition-all hover:border-brand-300 hover:shadow-raised"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-control bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                {CATEGORY_ICONS[cat.slug] ?? <BookOpen className="h-5 w-5" />}
              </div>
              <h3 className="font-bold text-ink transition-colors group-hover:text-brand-700">
                {cat.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-ink-subtle">
                {cat.description || `Explore ${cat.name.toLowerCase()} listings.`}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-accent-600 uppercase">
              Hand-picked campus deals
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
              Featured listings
            </h2>
          </div>
          <Link
            href="/products?sort=popular"
            className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800 whitespace-nowrap"
          >
            See more →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Popular Vendors */}
      <section className="border-y border-subtle bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
                Societies &amp; campus shops
              </p>
              <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
                Popular vendors
              </h2>
            </div>
            <Link
              href="/vendors"
              className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800 whitespace-nowrap"
            >
              All vendors →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularVendors.map((vendor) => (
              <Link
                key={vendor.id}
                href={`/vendors/${vendor.slug}`}
                className="group rounded-card border border-subtle bg-surface-muted/60 p-5 shadow-card transition-all hover:border-brand-300 hover:bg-surface hover:shadow-raised"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-gradient-to-br from-brand-600 to-accent-500 text-sm font-bold text-white shadow-card">
                    {vendor.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="rounded-full border border-subtle bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                    {vendor._count.products} items
                  </span>
                </div>
                <h3 className="font-bold text-ink transition-colors group-hover:text-brand-700">
                  {vendor.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                  {vendor.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Added Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Just listed today
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
              Recently added
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800 whitespace-nowrap"
          >
            Browse newest →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-panel bg-gradient-to-r from-brand-600 to-accent-600 p-8 text-white shadow-raised sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Have textbooks or society merch to sell?
            </h2>
            <p className="text-sm text-brand-100 sm:text-base">
              Launch your verified CampusMart storefront in under two minutes, get a short
              shareable link, and manage incoming student reservations in one dashboard.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/register?type=vendor"
              className="inline-flex h-12 items-center gap-2 rounded-control bg-white px-5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              Become a vendor
            </Link>
            <Link
              href="/help/vendors/becoming-a-vendor"
              className="inline-flex h-12 items-center gap-2 rounded-control border border-white/40 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Read seller guide
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
