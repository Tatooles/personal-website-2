import { describe, expect, it } from "vitest";

import { buildHomeSections } from "@/lib/home";
import type { ContentEntry } from "@/lib/content";

const projects: ContentEntry[] = [
  {
    slug: "beta-refresh",
    title: "Beta Refresh",
    summary: "Visual refresh and UX cleanup.",
    date: "2026-03-02",
    featured: false,
    tags: ["design"],
    status: "In progress",
    content: "Body",
  },
  {
    slug: "alpha-launch",
    title: "Alpha Launch",
    summary: "First release of the platform.",
    date: "2026-02-10",
    featured: true,
    tags: ["product"],
    status: "Shipped",
    content: "Body",
  },
];

const writing: ContentEntry[] = [
  {
    slug: "ship-small",
    title: "Ship Small",
    summary: "Why smaller launches matter.",
    date: "2026-04-01",
    featured: false,
    tags: ["process"],
    content: "Body",
  },
  {
    slug: "notes-on-systems",
    title: "Notes on Systems",
    summary: "A short essay about resilient systems.",
    date: "2026-01-11",
    featured: true,
    tags: ["engineering"],
    content: "Body",
  },
];

describe("buildHomeSections", () => {
  it("prefers featured projects and recent writing", () => {
    const sections = buildHomeSections(projects, writing);

    expect(sections.featuredProjects.map((entry) => entry.slug)).toEqual([
      "alpha-launch",
    ]);
    expect(sections.recentWriting.map((entry) => entry.slug)).toEqual([
      "ship-small",
      "notes-on-systems",
    ]);
  });
});
