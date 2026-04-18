import { beforeEach, describe, expect, it, vi } from "vitest";

const notFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

const getEntry = vi.fn();
const renderMdx = vi.fn();

vi.mock("next/navigation", () => ({
  notFound,
}));

vi.mock("@/lib/content", () => ({
  getCollection: vi.fn(),
  getEntry,
}));

vi.mock("@/lib/mdx", () => ({
  renderMdx,
}));

vi.mock("@/components/page-shell", () => ({
  PageShell: ({ children }: { children: React.ReactNode }) => children,
}));

describe("ProjectDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders compiled content for an existing project", async () => {
    getEntry.mockResolvedValue({
      title: "Alpha Launch",
      summary: "Launching the first version.",
      slug: "alpha-launch",
      content: "Alpha body",
    });
    renderMdx.mockResolvedValue(<p>Compiled Alpha</p>);

    const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");
    const page = await ProjectDetailPage({
      params: Promise.resolve({ slug: "alpha-launch" }),
    });

    expect(getEntry).toHaveBeenCalledWith("projects", "alpha-launch");
    expect(renderMdx).toHaveBeenCalledWith("Alpha body");
    expect(page).toBeTruthy();
  });

  it("calls notFound for a missing project slug", async () => {
    getEntry.mockRejectedValue(
      new Error('Missing content entry "missing-project" in "projects"'),
    );

    const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");

    await expect(
      ProjectDetailPage({
        params: Promise.resolve({ slug: "missing-project" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("lets MDX rendering errors bubble instead of converting them to 404s", async () => {
    getEntry.mockResolvedValue({
      title: "Alpha Launch",
      summary: "Launching the first version.",
      slug: "alpha-launch",
      content: "Broken Alpha",
    });
    renderMdx.mockRejectedValue(new Error("MDX compile failure"));

    const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");

    await expect(
      ProjectDetailPage({
        params: Promise.resolve({ slug: "alpha-launch" }),
      }),
    ).rejects.toThrow("MDX compile failure");
    expect(notFound).not.toHaveBeenCalled();
  });
});
