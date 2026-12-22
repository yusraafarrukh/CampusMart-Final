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
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.22),transparent_48%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                Trusted university marketplace
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                Buy, reserve &amp; sell across campus{" "}
                <span className="text-teal-300">in seconds.</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Discover affordable second-hand textbooks, electronics, society merch, and campus services from verified student shops — with live stock updates and safe atomic reservations.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400 transition-colors shadow-sm"
                >
                  Explore catalogue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/register?type=vendor"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Open a storefront
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-teal-400" aria-hidden="true" />
                  Verified campus vendors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  Atomic reservation safety
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[10/7] w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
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
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Published listings", value: stats.totalProducts.toLocaleString() },
              { label: "Approved vendors", value: stats.totalVendors.toLocaleString() },
              { label: "Orders completed & tracked", value: stats.totalOrders.toLocaleString() },
              { label: "Campus members", value: stats.totalUsers.toLocaleString() },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm"
              >
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-300 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Browse by department
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Featured categories
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {topCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.path}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all"
            >
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {CATEGORY_ICONS[cat.slug] ?? <BookOpen className="h-5 w-5" />}
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                {cat.description || `Explore ${cat.name.toLowerCase()} listings.`}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
              Hand-picked campus deals
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Featured listings
            </h2>
          </div>
          <Link
            href="/products?sort=popular"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
          >
            See more →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 2} />
          ))}
        </div>
      </section>

      {/* Popular Vendors */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Societies &amp; campus shops
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Popular vendors
              </h2>
            </div>
            <Link
              href="/vendors"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
            >
              All vendors →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularVendors.map((vendor) => (
              <Link
                key={vendor.id}
                href={`/vendors/${vendor.slug}`}
                className="group rounded-2xl border border-slate-200 bg-slate-50/60 p-5 hover:bg-white hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {vendor.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {vendor._count.products} items
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                  {vendor.name}
                </h3>
                <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                  {vendor.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Added Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Just listed today
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Recently added
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
          >
            Browse newest →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-teal-600 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Have textbooks or society merch to sell?
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base">
              Launch your verified CampusMart storefront in under two minutes, get a short shareable link, and manage incoming student reservations in one dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/register?type=vendor"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              Become a vendor
            </Link>
            <Link
              href="/help/vendors/becoming-a-vendor"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Read seller guide
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
