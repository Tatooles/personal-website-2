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

function normalizeDate(value: unknown) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new Error("Content entry has an invalid date field");
    }

    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "string" && isRealIsoDate(value)) {
    return value;
  }

  throw new Error("Content entry has an invalid date field");
}

function normalizeTags(value: unknown) {
  if (value === undefined) {
    return [];
  }

  if (Array.isArray(value) && value.every((tag) => typeof tag === "string")) {
    return value;
  }

  throw new Error("Content entry has invalid tags field");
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

function coerceEntry(fileContents: string): ContentEntry {
  const { data, content } = matter(fileContents);

  if (!data.title || !data.summary || !data.date || !data.slug) {
    throw new Error("Content entry is missing required frontmatter");
  }

  if (typeof data.title !== "string" || typeof data.summary !== "string" || typeof data.slug !== "string") {
    throw new Error("Content entry has invalid string frontmatter");
  }

  if (data.featured !== undefined && typeof data.featured !== "boolean") {
    throw new Error("Content entry has invalid featured field");
  }

  if (data.status !== undefined && typeof data.status !== "string") {
    throw new Error("Content entry has invalid status field");
  }

  return {
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    date: normalizeDate(data.date),
    featured: data.featured ?? false,
    tags: normalizeTags(data.tags),
    status: data.status,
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
        return coerceEntry(raw);
      }),
  );

  assertUniqueSlugs(entries, kind);

  return entries.sort((left, right) => right.date.localeCompare(left.date));
}

export async function getEntry(
  kind: ContentKind,
  slug: string,
  rootDir = path.join(process.cwd(), "content"),
) {
  const collection = await getCollection(kind, rootDir);
  const entry = collection.find((item) => item.slug === slug);

  if (!entry) {
    throw new Error(`Missing content entry "${slug}" in "${kind}"`);
  }

  return entry;
}
