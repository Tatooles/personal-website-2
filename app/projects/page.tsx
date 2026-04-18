import type { Metadata } from "next";

import { ContentCard } from "@/components/content-card";
import { PageShell } from "@/components/page-shell";
import { getCollection } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected product, design, and engineering projects by Kevin Tatooles.",
};

export default async function ProjectsPage() {
  const projects = await getCollection("projects");

  return (
    <PageShell title="Projects" intro="Selected product, design, and engineering work.">
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((entry) => (
          <ContentCard
            key={entry.slug}
            href={`/projects/${entry.slug}`}
            title={entry.title}
            summary={entry.summary}
            meta={entry.status ? `${entry.date} · ${entry.status}` : entry.date}
          />
        ))}
      </div>
    </PageShell>
  );
}
