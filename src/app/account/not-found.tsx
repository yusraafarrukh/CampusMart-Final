import Link from "next/link";
import { SearchX } from "lucide-react";

export default function AccountNotFound() {
  return (
    <div className="space-y-4 rounded-panel border border-subtle bg-surface p-8 text-center shadow-card">
      <SearchX className="mx-auto h-8 w-8 text-ink-subtle" aria-hidden="true" />
      <h1 className="text-xl font-bold text-ink">Page not found</h1>
      <p className="text-sm text-ink-muted">
        The account page you are looking for does not exist, or the order you tried to open is
        not yours to view.
      </p>
      <Link
        href="/account"
        className="inline-flex h-11 items-center rounded-control bg-brand-600 px-5 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
      >
        Back to my account
      </Link>
    </div>
  );
}
