import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { getCollection, getEntry } from "@/lib/content";

const fixturesRoot = `${process.cwd()}/tests/fixtures/content`;

async function writeCollectionFixture(
  kind: "projects" | "writing",
  slug: string,
  body: string,
) {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "content-fixture-"));
  const directory = path.join(rootDir, kind);

  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, `${slug}.mdx`), body, "utf8");

  return rootDir;
}

describe("content loaders", () => {
  it("sorts collection entries by date descending", async () => {
    const projects = await getCollection("projects", fixturesRoot);

    expect(projects.map((entry) => entry.slug)).toEqual([
      "beta-refresh",
      "alpha-launch",
    ]);
  });

  it("returns a single entry by slug", async () => {
    const entry = await getEntry("writing", "ship-small", fixturesRoot);

    expect(entry.slug).toBe("ship-small");
    expect(entry.title).toBe("Ship Small");
    expect(entry.content).toContain("Ship small body.");
  });

  it("throws when an entry is missing", async () => {
    await expect(
      getEntry("projects", "missing-entry", fixturesRoot),
    ).rejects.toThrow('Missing content entry "missing-entry" in "projects"');
  });

  it("normalizes bare YAML dates to ISO strings", async () => {
    const rootDir = await writeCollectionFixture(
      "projects",
      "date-normalization",
      `---
title: "Date Normalization"
summary: "Verifies bare YAML dates."
date: 2026-02-10
slug: "date-normalization"
featured: true
tags:
  - testing
---

Normalization body.
`,
    );

    const [entry] = await getCollection("projects", rootDir);

    expect(entry.date).toBe("2026-02-10");
  });

  it("throws when frontmatter field types are invalid", async () => {
    const rootDir = await writeCollectionFixture(
      "writing",
      "invalid-types",
      `---
title: "Invalid Types"
summary: "Catches malformed frontmatter."
date: "2026-04-02"
slug: "invalid-types"
featured: "false"
tags: process
---

Invalid body.
`,
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      'Content entry has invalid featured field',
    );
  });
});
