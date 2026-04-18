import { notFound } from "next/navigation";

import { PageShell } from "@/components/page-shell";
import { getCollection, getEntry } from "@/lib/content";
import { renderMdx } from "@/lib/mdx";

export async function generateStaticParams() {
  const writing = await getCollection("writing");
  return writing.map((entry) => ({ slug: entry.slug }));
}

export default async function WritingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntry("writing", slug).catch(() => notFound());
  const body = await renderMdx(entry.content).catch(() => notFound());

  return (
    <PageShell title={entry.title} intro={entry.summary}>
      <article className="max-w-3xl space-y-6 text-base leading-8 text-zinc-700">{body}</article>
    </PageShell>
  );
}
