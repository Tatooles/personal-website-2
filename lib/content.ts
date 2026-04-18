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

function coerceEntry(fileContents: string): ContentEntry {
  const { data, content } = matter(fileContents);

  if (!data.title || !data.summary || !data.date || !data.slug) {
    throw new Error("Content entry is missing required frontmatter");
  }

  return {
    slug: String(data.slug),
    title: String(data.title),
    summary: String(data.summary),
    date: String(data.date),
    featured: Boolean(data.featured),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    status: data.status ? String(data.status) : undefined,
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
