import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/page-shell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Kevin Tatooles by email or through linked social profiles.",
};

export default function ContactPage() {
  return (
    <PageShell title="Contact" intro="The simplest way to reach me is by email.">
      <div className="max-w-2xl space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm shadow-zinc-200/60">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Email</p>
          <a href={`mailto:${siteConfig.email}`} className="mt-2 inline-flex text-lg font-medium text-zinc-950">
            {siteConfig.email}
          </a>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Elsewhere</p>
          <ul className="mt-3 space-y-3 text-base text-zinc-700">
            {siteConfig.socialLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} target="_blank" rel="noreferrer" className="hover:text-zinc-950">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageShell>
  );
}
