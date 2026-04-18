import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/page-shell";
import {
  getCollection,
  getEntry,
  MissingContentEntryError,
} from "@/lib/content";
import { renderMdx } from "@/lib/mdx";

export async function generateStaticParams() {
  const projects = await getCollection("projects");
  return projects.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry("projects", slug).catch((error: unknown) => {
    if (error instanceof MissingContentEntryError) {
      return notFound();
    }

    throw error;
  });

  return {
    title: entry.title,
    description: entry.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntry("projects", slug).catch((error: unknown) => {
    if (error instanceof MissingContentEntryError) {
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
