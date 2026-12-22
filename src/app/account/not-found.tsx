import Link from "next/link";
import { SearchX } from "lucide-react";

export default function AccountNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
      <SearchX className="h-8 w-8 mx-auto text-slate-400" aria-hidden="true" />
      <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
      <p className="text-sm text-slate-600">
        The account page you are looking for does not exist, or the order you tried to open is not
        yours to view.
      </p>
      <Link
        href="/account"
        className="inline-flex h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Back to my account
      </Link>
    </div>
  );
}
