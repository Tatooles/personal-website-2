import Link from "next/link";

import { ContentCard } from "@/components/content-card";
import { PageShell } from "@/components/page-shell";
import { SectionHeading } from "@/components/section-heading";
import { siteConfig } from "@/config/site";
import { getCollection } from "@/lib/content";
import { buildHomeSections } from "@/lib/home";

export default async function HomePage() {
  const projects = await getCollection("projects");
  const writing = await getCollection("writing");
  const { featuredProjects, recentWriting } = buildHomeSections(projects, writing);

  return (
    <PageShell>
      <section className="grid gap-8 border-b border-zinc-200 pb-16 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Personal Site</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight text-zinc-950">
            {siteConfig.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600">{siteConfig.intro}</p>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-200/60">
          <p className="text-sm text-zinc-500">Get in touch</p>
          <p className="mt-3 text-base leading-7 text-zinc-700">
            Reach out by email or find me on the platforms linked below.
          </p>
          <Link href="/contact" className="mt-6 inline-flex text-sm font-semibold text-zinc-950">
            Go to contact
          </Link>
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading
          eyebrow="Projects"
          title="Selected work"
          description="A few recent projects and experiments."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {featuredProjects.map((entry) => (
            <ContentCard
              key={entry.slug}
              href={`/projects/${entry.slug}`}
              title={entry.title}
              summary={entry.summary}
              meta={entry.status ? `${entry.date} · ${entry.status}` : entry.date}
            />
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeading
          eyebrow="Writing"
          title="Recent notes"
          description="Essays, working notes, and process writing."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {recentWriting.map((entry) => (
            <ContentCard
              key={entry.slug}
              href={`/writing/${entry.slug}`}
              title={entry.title}
              summary={entry.summary}
              meta={entry.date}
            />
          ))}
        </div>
      </section>
    </PageShell>
  );
}
