import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested page could not be found on Kevin Tatooles' personal site.",
};

export default function NotFoundPage() {
  return (
    <PageShell
      title="Page not found"
      intro="The page you requested does not exist or may have moved."
    >
      <div className="max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm shadow-zinc-200/60">
        <p className="text-base leading-7 text-zinc-700">
          Try heading back home or browsing the projects and writing sections.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <Link href="/" className="underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-950">
            Back home
          </Link>
          <Link
            href="/projects"
            className="underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-950"
          >
            View projects
          </Link>
          <Link
            href="/writing"
            className="underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-950"
          >
            Read writing
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
