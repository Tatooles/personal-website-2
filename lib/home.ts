import type { ContentEntry } from "@/lib/content";

export function buildHomeSections(projects: ContentEntry[], writing: ContentEntry[]) {
  const featuredProjects = projects.filter((entry) => entry.featured).slice(0, 2);
  const recentWriting = [...writing].slice(0, 3);

  return {
    featuredProjects: featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 2),
    recentWriting,
  };
}
