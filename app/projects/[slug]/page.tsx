import { notFound } from "next/navigation";

import { PageShell } from "@/components/page-shell";
import { getCollection, getEntry } from "@/lib/content";
import { renderMdx } from "@/lib/mdx";

function isMissingProjectEntryError(error: unknown, slug: string) {
  return (
    error instanceof Error &&
    error.message === `Missing content entry "${slug}" in "projects"`
  );
}

export async function generateStaticParams() {
  const projects = await getCollection("projects");
  return projects.map((entry) => ({ slug: entry.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntry("projects", slug).catch((error: unknown) => {
    if (isMissingProjectEntryError(error, slug)) {
      return notFound();
    }

    throw error;
  });
  const body = await renderMdx(entry.content);

  return (
    <PageShell title={entry.title} intro={entry.summary}>
      <article className="max-w-3xl space-y-6 text-base leading-8 text-zinc-700">{body}</article>
    </PageShell>
  );
}
