import type { Metadata } from "next";

import { ContentCard } from "@/components/content-card";
import { PageShell } from "@/components/page-shell";
import { getCollection } from "@/lib/content";

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays, notes, and process writing by Kevin Tatooles.",
};

export default async function WritingPage() {
  const writing = await getCollection("writing");

  return (
    <PageShell title="Writing" intro="Essays, notes, and process posts.">
      <div className="grid gap-6 md:grid-cols-2">
        {writing.map((entry) => (
          <ContentCard
            key={entry.slug}
            href={`/writing/${entry.slug}`}
            title={entry.title}
            summary={entry.summary}
            meta={entry.date}
          />
        ))}
      </div>
    </PageShell>
  );
}
