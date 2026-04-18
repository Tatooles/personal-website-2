import { describe, expect, it } from "vitest";

import { getCollection, getEntry } from "@/lib/content";

const fixturesRoot = `${process.cwd()}/tests/fixtures/content`;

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
});
