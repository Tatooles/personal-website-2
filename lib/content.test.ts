import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  getCollection,
  getEntry,
  MissingContentEntryError,
} from "@/lib/content";

const fixturesRoot = `${process.cwd()}/tests/fixtures/content`;

async function writeCollectionFixtures(
  kind: "projects" | "writing",
  files: Record<string, string>,
) {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "content-fixture-"));
  const directory = path.join(rootDir, kind);

  await mkdir(directory, { recursive: true });

  await Promise.all(
    Object.entries(files).map(([slug, body]) =>
      writeFile(path.join(directory, `${slug}.mdx`), body, "utf8"),
    ),
  );

  return rootDir;
}

describe("content loaders", () => {
  it("sorts collection entries by date descending", async () => {
    const projects = await getCollection("projects", fixturesRoot);

    expect(projects.map((entry) => entry.slug)).toEqual([
      "beta-refresh",
      "alpha-launch",
    ]);
    expect(projects[0]).toMatchObject({
      slug: "beta-refresh",
      featured: false,
      tags: ["design"],
      status: "In progress",
    });
    expect(projects[1]).toMatchObject({
      slug: "alpha-launch",
      featured: true,
      tags: ["product"],
      status: "Shipped",
    });
  });

  it("uses slug as a deterministic tiebreaker for same-day entries", async () => {
    const rootDir = await writeCollectionFixtures(
      "projects",
      {
        zeta: `---
title: "Zeta"
summary: "Later in the alphabet."
date: "2026-04-02"
slug: "zeta"
featured: false
tags:
  - test
---

Zeta body.
`,
        alpha: `---
title: "Alpha"
summary: "Earlier in the alphabet."
date: "2026-04-02"
slug: "alpha"
featured: false
tags:
  - test
---

Alpha body.
`,
      },
    );

    const entries = await getCollection("projects", rootDir);

    expect(entries.map((entry) => entry.slug)).toEqual(["alpha", "zeta"]);
  });

  it("returns a single entry by slug", async () => {
    const entry = await getEntry("writing", "ship-small", fixturesRoot);

    expect(entry.slug).toBe("ship-small");
    expect(entry.title).toBe("Ship Small");
    expect(entry.content).toContain("Ship small body.");
  });

  it("defaults omitted optional metadata", async () => {
    const rootDir = await writeCollectionFixtures("writing", {
      "minimal-entry": `---
title: "Minimal Entry"
summary: "No optional metadata."
date: "2026-04-05"
slug: "minimal-entry"
---

Minimal body.
`,
    });

    const [entry] = await getCollection("writing", rootDir);

    expect(entry).toMatchObject({
      slug: "minimal-entry",
      featured: false,
      tags: [],
      status: undefined,
    });
  });

  it("throws when an entry is missing", async () => {
    await expect(
      getEntry("projects", "missing-entry", fixturesRoot),
    ).rejects.toBeInstanceOf(MissingContentEntryError);
  });

  it("normalizes bare YAML dates to ISO strings", async () => {
    const rootDir = await writeCollectionFixtures(
      "projects",
      {
        "date-normalization": `---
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
      },
    );

    const [entry] = await getCollection("projects", rootDir);

    expect(entry.date).toBe("2026-02-10");
  });

  it("normalizes bare YAML dates from CRLF frontmatter", async () => {
    const rootDir = await writeCollectionFixtures("projects", {
      "crlf-date": `---\r
title: "CRLF Date"\r
summary: "Verifies CRLF frontmatter."\r
date: 2026-02-10\r
slug: "crlf-date"\r
featured: true\r
tags:\r
  - testing\r
---\r
\r
CRLF body.\r
`,
    });

    const [entry] = await getCollection("projects", rootDir);

    expect(entry.date).toBe("2026-02-10");
  });

  it("throws when the featured field type is invalid", async () => {
    const rootDir = await writeCollectionFixtures(
      "writing",
      {
        "invalid-featured": `---
title: "Invalid Types"
summary: "Catches malformed frontmatter."
date: "2026-04-02"
slug: "invalid-featured"
featured: "false"
tags:
  - process
---

Invalid body.
`,
      },
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      "invalid-featured.mdx: invalid featured field",
    );
  });

  it("throws when the tags field type is invalid", async () => {
    const rootDir = await writeCollectionFixtures(
      "writing",
      {
        "invalid-tags": `---
title: "Invalid Tags"
summary: "Catches malformed tags."
date: "2026-04-02"
slug: "invalid-tags"
featured: false
tags: process
---

Invalid body.
`,
      },
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      "invalid-tags.mdx: invalid tags field",
    );
  });

  it("throws when the status field type is invalid", async () => {
    const rootDir = await writeCollectionFixtures(
      "projects",
      {
        "invalid-status": `---
title: "Invalid Status"
summary: "Catches malformed status."
date: "2026-04-02"
slug: "invalid-status"
featured: false
tags:
  - process
status:
  state: shipped
---

Invalid body.
`,
      },
    );

    await expect(getCollection("projects", rootDir)).rejects.toThrow(
      "invalid-status.mdx: invalid status field",
    );
  });

  it("throws when writing entries include project-only status metadata", async () => {
    const rootDir = await writeCollectionFixtures(
      "writing",
      {
        "writing-status": `---
title: "Writing Status"
summary: "Rejects project-only metadata."
date: "2026-04-02"
slug: "writing-status"
status: "Shipped"
---

Invalid body.
`,
      },
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      "writing-status.mdx: unsupported status field",
    );
  });

  it("throws when the date field is impossible", async () => {
    const rootDir = await writeCollectionFixtures(
      "writing",
      {
        "invalid-date": `---
title: "Invalid Date"
summary: "Rejects impossible dates."
date: "2026-02-31"
slug: "invalid-date"
featured: false
tags:
  - process
---

Invalid body.
`,
      },
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      "invalid-date.mdx: invalid date field",
    );
  });

  it("throws when the date field is a timestamp instead of a calendar day", async () => {
    const rootDir = await writeCollectionFixtures(
      "writing",
      {
        "timestamp-date": `---
title: "Timestamp Date"
summary: "Rejects timestamp values."
date: 2026-02-10T23:00:00-05:00
slug: "timestamp-date"
featured: false
tags:
  - process
---

Invalid body.
`,
      },
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      "timestamp-date.mdx: invalid date field",
    );
  });

  it("throws when required frontmatter is missing", async () => {
    const rootDir = await writeCollectionFixtures(
      "writing",
      {
        "missing-title": `---
summary: "Missing required title."
date: "2026-04-02"
slug: "missing-title"
featured: false
tags:
  - process
---

Invalid body.
`,
      },
    );

    await expect(getCollection("writing", rootDir)).rejects.toThrow(
      "missing-title.mdx: missing required frontmatter",
    );
  });

  it("throws when required string frontmatter has the wrong type", async () => {
    const rootDir = await writeCollectionFixtures(
      "projects",
      {
        "invalid-title-type": `---
title: 123
summary: "Invalid title type."
date: "2026-04-02"
slug: "invalid-title-type"
featured: false
tags:
  - process
---

Invalid body.
`,
      },
    );

    await expect(getCollection("projects", rootDir)).rejects.toThrow(
      "invalid-title-type.mdx: invalid string frontmatter",
    );
  });

  it("throws when duplicate slugs exist in a collection", async () => {
    const rootDir = await writeCollectionFixtures(
      "projects",
      {
        "first-entry": `---
title: "First Entry"
summary: "First duplicate slug."
date: "2026-04-02"
slug: "duplicate-slug"
featured: false
tags:
  - process
---

First body.
`,
        "second-entry": `---
title: "Second Entry"
summary: "Second duplicate slug."
date: "2026-04-03"
slug: "duplicate-slug"
featured: true
tags:
  - process
---

Second body.
`,
      },
    );

    await expect(getCollection("projects", rootDir)).rejects.toThrow(
      'Duplicate content slug "duplicate-slug" in "projects"',
    );
  });
});
