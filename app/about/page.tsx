import type { Metadata } from "next";

import { PageShell } from "@/components/page-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: "Learn more about Kevin Tatooles, his work, and how he approaches building products.",
};

export default function AboutPage() {
  return (
    <PageShell title="About" intro="A little more context on what I make and how I work.">
      <div className="max-w-3xl space-y-6 text-base leading-8 text-zinc-700">
        <p>{siteConfig.intro}</p>
        <p>
          This site is structured to hold both project work and writing so the portfolio and the
          thinking around it can live together.
        </p>
      </div>
    </PageShell>
  );
}
