import type { ContentEntry } from "@/lib/content";

function sortByDateDesc(entries: ContentEntry[]) {
  return [...entries].sort((left, right) => right.date.localeCompare(left.date));
}

export function buildHomeSections(projects: ContentEntry[], writing: ContentEntry[]) {
  const sortedProjects = sortByDateDesc(projects);
  const featuredProjects = sortedProjects
    .filter((entry) => entry.featured)
    .slice(0, 2);
  const fallbackProjects = sortedProjects.filter((entry) => !entry.featured);
  const selectedProjects =
    featuredProjects.length > 0
      ? [...featuredProjects, ...fallbackProjects].slice(0, 2)
      : sortedProjects.slice(0, 2);
  const recentWriting = sortByDateDesc(writing).slice(0, 3);

  return {
    featuredProjects: selectedProjects,
    recentWriting,
  };
}
