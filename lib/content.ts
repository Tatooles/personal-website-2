import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

export type ContentKind = "projects" | "writing";

export type ContentEntry = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  featured: boolean;
  tags: string[];
  status?: string;
  content: string;
};

export class MissingContentEntryError extends Error {
  kind: ContentKind;
  slug: string;

  constructor(kind: ContentKind, slug: string) {
    super(`Missing content entry "${slug}" in "${kind}"`);
    this.name = "MissingContentEntryError";
    this.kind = kind;
    this.slug = slug;
  }
}

function getDirectory(kind: ContentKind, rootDir: string) {
  return path.join(rootDir, kind);
}

function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isRealIsoDate(value: string) {
  if (!isIsoDate(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    !Number.isNaN(date.getTime()) &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function getRawFrontmatterValue(fileContents: string, key: string) {
  const frontmatter = fileContents.match(/^---\r?\n([\s\S]*?)\r?\n---/);

  if (!frontmatter) {
    return undefined;
  }

  const field = frontmatter[1].match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
  return field?.[1]?.trim();
}

function normalizeDate(value: unknown, rawValue: string | undefined, sourceLabel: string) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime()) || !rawValue || !isRealIsoDate(rawValue)) {
      throw new Error(`${sourceLabel}: invalid date field`);
    }

    return rawValue;
  }

  if (typeof value === "string" && isRealIsoDate(value)) {
    return value;
  }

  throw new Error(`${sourceLabel}: invalid date field`);
}

function normalizeTags(value: unknown, sourceLabel: string) {
  if (value === undefined) {
    return [];
  }

  if (Array.isArray(value) && value.every((tag) => typeof tag === "string")) {
    return value;
  }

  throw new Error(`${sourceLabel}: invalid tags field`);
}

function assertUniqueSlugs(entries: ContentEntry[], kind: ContentKind) {
  const seen = new Set<string>();

  for (const entry of entries) {
    if (seen.has(entry.slug)) {
      throw new Error(`Duplicate content slug "${entry.slug}" in "${kind}"`);
    }

    seen.add(entry.slug);
  }
}

function coerceEntry(
  kind: ContentKind,
  fileContents: string,
  sourceLabel: string,
): ContentEntry {
  const { data, content } = matter(fileContents);
  const rawDateValue = getRawFrontmatterValue(fileContents, "date");

  if (!data.title || !data.summary || !data.date || !data.slug) {
    throw new Error(`${sourceLabel}: missing required frontmatter`);
  }

  if (typeof data.title !== "string" || typeof data.summary !== "string" || typeof data.slug !== "string") {
    throw new Error(`${sourceLabel}: invalid string frontmatter`);
  }

  if (data.featured !== undefined && typeof data.featured !== "boolean") {
    throw new Error(`${sourceLabel}: invalid featured field`);
  }

  if (data.status !== undefined && typeof data.status !== "string") {
    throw new Error(`${sourceLabel}: invalid status field`);
  }

  if (kind === "writing" && data.status !== undefined) {
    throw new Error(`${sourceLabel}: unsupported status field`);
  }

  return {
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    date: normalizeDate(data.date, rawDateValue, sourceLabel),
    featured: data.featured ?? false,
    tags: normalizeTags(data.tags, sourceLabel),
    status: kind === "projects" ? data.status : undefined,
    content: content.trim(),
  };
}

export async function getCollection(
  kind: ContentKind,
  rootDir = path.join(process.cwd(), "content"),
) {
  const directory = getDirectory(kind, rootDir);
  const files = await readdir(directory);

  const entries = await Promise.all(
    files
      .filter((file) => file.endsWith(".mdx"))
      .map(async (file) => {
        const fullPath = path.join(directory, file);
        const raw = await readFile(fullPath, "utf8");
        return coerceEntry(kind, raw, fullPath);
      }),
  );

  assertUniqueSlugs(entries, kind);

  return entries.sort((left, right) => {
    const byDate = right.date.localeCompare(left.date);

    if (byDate !== 0) {
      return byDate;
    }

    return left.slug.localeCompare(right.slug);
  });
}

export async function getEntry(
  kind: ContentKind,
  slug: string,
  rootDir = path.join(process.cwd(), "content"),
) {
  const collection = await getCollection(kind, rootDir);
  const entry = collection.find((item) => item.slug === slug);

  if (!entry) {
    throw new MissingContentEntryError(kind, slug);
  }

  return entry;
}
