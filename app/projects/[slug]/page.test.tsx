import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  class MissingContentEntryError extends Error {
    kind: "projects" | "writing";
    slug: string;

    constructor(kind: "projects" | "writing", slug: string) {
      super(`Missing content entry "${slug}" in "${kind}"`);
      this.name = "MissingContentEntryError";
      this.kind = kind;
      this.slug = slug;
    }
  }

  return {
    notFound: vi.fn(() => {
      throw new Error("NEXT_NOT_FOUND");
    }),
    getEntry: vi.fn(),
    renderMdx: vi.fn(),
    MissingContentEntryError,
  };
});

vi.mock("next/navigation", () => ({
  notFound: mocks.notFound,
}));

vi.mock("@/lib/content", () => ({
  getCollection: vi.fn(),
  getEntry: mocks.getEntry,
  MissingContentEntryError: mocks.MissingContentEntryError,
}));

vi.mock("@/lib/mdx", () => ({
  renderMdx: mocks.renderMdx,
}));

vi.mock("@/components/page-shell", () => ({
  PageShell: ({ children }: { children: React.ReactNode }) => children,
}));

describe("ProjectDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders compiled content for an existing project", async () => {
    mocks.getEntry.mockResolvedValue({
      title: "Alpha Launch",
      summary: "Launching the first version.",
      slug: "alpha-launch",
      content: "Alpha body",
    });
    mocks.renderMdx.mockResolvedValue(<p>Compiled Alpha</p>);

    const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");
    const page = await ProjectDetailPage({
      params: Promise.resolve({ slug: "alpha-launch" }),
    });

    expect(mocks.getEntry).toHaveBeenCalledWith("projects", "alpha-launch");
    expect(mocks.renderMdx).toHaveBeenCalledWith("Alpha body");
    expect(page).toBeTruthy();
  });

  it("calls notFound for a missing project slug", async () => {
    mocks.getEntry.mockRejectedValue(
      new mocks.MissingContentEntryError("projects", "missing-project"),
    );

    const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");

    await expect(
      ProjectDetailPage({
        params: Promise.resolve({ slug: "missing-project" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mocks.notFound).toHaveBeenCalled();
  });

  it("lets MDX rendering errors bubble instead of converting them to 404s", async () => {
    mocks.getEntry.mockResolvedValue({
      title: "Alpha Launch",
      summary: "Launching the first version.",
      slug: "alpha-launch",
      content: "Broken Alpha",
    });
    mocks.renderMdx.mockRejectedValue(new Error("MDX compile failure"));

    const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");

    await expect(
      ProjectDetailPage({
        params: Promise.resolve({ slug: "alpha-launch" }),
      }),
    ).rejects.toThrow("MDX compile failure");
    expect(mocks.notFound).not.toHaveBeenCalled();
  });
});
