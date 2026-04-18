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

const unsortedProjects: ContentEntry[] = [
  {
    slug: "older-featured",
    title: "Older Featured",
    summary: "Older featured project.",
    date: "2026-01-10",
    featured: true,
    tags: ["product"],
    status: "Shipped",
    content: "Body",
  },
  {
    slug: "recent-unfeatured",
    title: "Recent Unfeatured",
    summary: "Recent unfeatured project.",
    date: "2026-04-05",
    featured: false,
    tags: ["design"],
    status: "In progress",
    content: "Body",
  },
  {
    slug: "recent-featured",
    title: "Recent Featured",
    summary: "Recent featured project.",
    date: "2026-04-10",
    featured: true,
    tags: ["design"],
    status: "Shipped",
    content: "Body",
  },
];

const fallbackProjects: ContentEntry[] = [
  {
    slug: "fallback-oldest",
    title: "Fallback Oldest",
    summary: "Oldest fallback project.",
    date: "2026-01-01",
    featured: false,
    tags: ["product"],
    status: "Archived",
    content: "Body",
  },
  {
    slug: "fallback-newest",
    title: "Fallback Newest",
    summary: "Newest fallback project.",
    date: "2026-04-20",
    featured: false,
    tags: ["design"],
    status: "Shipped",
    content: "Body",
  },
  {
    slug: "fallback-middle",
    title: "Fallback Middle",
    summary: "Middle fallback project.",
    date: "2026-03-15",
    featured: false,
    tags: ["engineering"],
    status: "In progress",
    content: "Body",
  },
];

const unsortedWriting: ContentEntry[] = [
  {
    slug: "writing-oldest",
    title: "Writing Oldest",
    summary: "Oldest writing entry.",
    date: "2026-01-01",
    featured: false,
    tags: ["notes"],
    content: "Body",
  },
  {
    slug: "writing-newest",
    title: "Writing Newest",
    summary: "Newest writing entry.",
    date: "2026-05-01",
    featured: false,
    tags: ["notes"],
    content: "Body",
  },
  {
    slug: "writing-middle",
    title: "Writing Middle",
    summary: "Middle writing entry.",
    date: "2026-03-01",
    featured: false,
    tags: ["notes"],
    content: "Body",
  },
  {
    slug: "writing-second",
    title: "Writing Second",
    summary: "Second newest writing entry.",
    date: "2026-04-15",
    featured: false,
    tags: ["notes"],
    content: "Body",
  },
];

describe("buildHomeSections", () => {
  it("prefers featured projects and recent writing", () => {
    const sections = buildHomeSections(projects, writing);

    expect(sections.featuredProjects.map((entry) => entry.slug)).toEqual([
      "alpha-launch",
      "beta-refresh",
    ]);
    expect(sections.recentWriting.map((entry) => entry.slug)).toEqual([
      "ship-small",
      "notes-on-systems",
    ]);
  });

  it("sorts inputs by date and caps featured projects and recent writing", () => {
    const sections = buildHomeSections(unsortedProjects, unsortedWriting);

    expect(sections.featuredProjects.map((entry) => entry.slug)).toEqual([
      "recent-featured",
      "older-featured",
    ]);
    expect(sections.recentWriting.map((entry) => entry.slug)).toEqual([
      "writing-newest",
      "writing-second",
      "writing-middle",
    ]);
  });

  it("falls back to the two most recent projects when none are featured", () => {
    const sections = buildHomeSections(fallbackProjects, unsortedWriting);

    expect(sections.featuredProjects.map((entry) => entry.slug)).toEqual([
      "fallback-newest",
      "fallback-middle",
    ]);
  });
});
