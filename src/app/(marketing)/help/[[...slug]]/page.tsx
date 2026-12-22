import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, ChevronRight, LifeBuoy } from "lucide-react";
import {
  HELP_ARTICLES,
  getHelpArticle,
  getHelpCategories,
} from "@/data/help-articles";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    { slug: [] },
    ...HELP_ARTICLES.map((article) => ({ slug: article.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!slug || slug.length === 0) {
    return {
      title: "Help Centre",
      description:
        "CampusMart guides for buyers, vendors, reservations, refunds, and campus pickup safety.",
    };
  }
  const article = getHelpArticle(slug);
  if (!article) return { title: "Help Article Not Found" };
  return {
    title: `${article.title} — Help Centre`,
    description: article.summary,
  };
}

export default async function HelpPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const categories = getHelpCategories();

  // Optional catch-all root: /help
  if (!slug || slug.length === 0) {
    return (
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-panel bg-gradient-to-br from-hero to-brand-800 p-8 text-white shadow-raised sm:p-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
            Statically generated Help Centre (SSG)
          </div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            How can we help you today?
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100 sm:text-base">
            Clear guides on reserving items, refunds, campus pickup safety, opening a verified
            student vendor shop, and protecting your account.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {categories.map((cat) => (
            <section
              key={cat.name}
              className="rounded-card border border-subtle bg-surface p-6 shadow-card"
            >
              <div className="mb-4 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-brand-600" aria-hidden="true" />
                <h2 className="text-lg font-bold text-ink">{cat.name}</h2>
              </div>
              <ul className="space-y-3">
                {cat.articles.map((article) => (
                  <li key={article.slug.join("/")}>
                    <Link
                      href={`/help/${article.slug.join("/")}`}
                      className="group -mx-3 flex items-start justify-between gap-3 rounded-control p-3 transition-colors hover:bg-brand-50/70"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink transition-colors group-hover:text-brand-700">
                          {article.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-ink-subtle">
                          {article.summary}
                        </p>
                      </div>
                      <ChevronRight
                        className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle transition-colors group-hover:text-brand-600"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    );
  }

  const article = getHelpArticle(slug);
  if (!article) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-xs text-ink-subtle"
      >
        <Link href="/help" className="transition-colors hover:text-brand-600">
          Help Centre
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{article.category}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-ink">{article.title}</span>
      </nav>

      <article className="space-y-6 rounded-panel border border-subtle bg-surface p-7 shadow-card sm:p-10">
        <header className="space-y-2 border-b border-subtle pb-6">
          <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700">
            {article.category}
          </span>
          <h1 className="text-3xl font-extrabold text-ink">{article.title}</h1>
          <p className="text-base text-ink-muted">{article.summary}</p>
          <p className="pt-1 text-xs text-ink-subtle">
            Last updated: {article.updatedAt}
          </p>
        </header>

        <div className="space-y-4 text-[15px] leading-relaxed text-ink-muted">
          {article.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-6">
          <Link
            href="/help"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control px-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All help topics
          </Link>
          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-control px-1 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
          >
            Browse marketplace →
          </Link>
        </footer>
      </article>
    </div>
  );
}
