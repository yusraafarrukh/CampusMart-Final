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
      description: "CampusMart guides for buyers, vendors, reservations, refunds, and campus pickup safety.",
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-slate-900 p-8 sm:p-10 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold mb-3">
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
            Statically generated Help Centre (SSG)
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            How can we help you today?
          </h1>
          <p className="text-indigo-100 mt-2 max-w-2xl text-sm sm:text-base">
            Clear guides on reserving items, refunds, campus pickup safety, opening a verified student vendor shop, and protecting your account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => (
            <section
              key={cat.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
              </div>
              <ul className="space-y-3">
                {cat.articles.map((article) => (
                  <li key={article.slug.join("/")}>
                    <Link
                      href={`/help/${article.slug.join("/")}`}
                      className="group flex items-start justify-between gap-3 rounded-xl p-3 -mx-3 hover:bg-indigo-50/70 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                          {article.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {article.summary}
                        </p>
                      </div>
                      <ChevronRight
                        className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 shrink-0 mt-0.5"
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-6">
        <Link href="/help" className="hover:text-indigo-600">
          Help Centre
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{article.category}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="text-slate-900 font-medium truncate">{article.title}</span>
      </nav>

      <article className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-xs space-y-6">
        <header className="space-y-2 border-b border-slate-100 pb-6">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
            {article.category}
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900">{article.title}</h1>
          <p className="text-slate-600 text-base">{article.summary}</p>
          <p className="text-xs text-slate-400 pt-1">Last updated: {article.updatedAt}</p>
        </header>

        <div className="space-y-4 text-slate-700 leading-relaxed text-[15px]">
          {article.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <footer className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/help"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All help topics
          </Link>
          <Link
            href="/products"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Browse marketplace →
          </Link>
        </footer>
      </article>
    </div>
  );
}
