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

describe("WritingDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders compiled content for an existing writing slug", async () => {
    mocks.getEntry.mockResolvedValue({
      title: "Ship Small",
      summary: "Why smaller launches matter.",
      slug: "ship-small",
      content: "Ship Small body",
    });
    mocks.renderMdx.mockResolvedValue(<p>Compiled Writing</p>);

    const { default: WritingDetailPage } = await import("@/app/writing/[slug]/page");
    const page = await WritingDetailPage({
      params: Promise.resolve({ slug: "ship-small" }),
    });

    expect(mocks.getEntry).toHaveBeenCalledWith("writing", "ship-small");
    expect(mocks.renderMdx).toHaveBeenCalledWith("Ship Small body");
    expect(page).toBeTruthy();
  });

  it("calls notFound for a missing writing slug", async () => {
    mocks.getEntry.mockRejectedValue(
      new mocks.MissingContentEntryError("writing", "missing-writing"),
    );

    const { default: WritingDetailPage } = await import("@/app/writing/[slug]/page");

    await expect(
      WritingDetailPage({
        params: Promise.resolve({ slug: "missing-writing" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mocks.notFound).toHaveBeenCalled();
  });

  it("lets MDX rendering errors bubble instead of converting them to 404s", async () => {
    mocks.getEntry.mockResolvedValue({
      title: "Ship Small",
      summary: "Why smaller launches matter.",
      slug: "ship-small",
      content: "Broken Writing",
    });
    mocks.renderMdx.mockRejectedValue(new Error("MDX compile failure"));

    const { default: WritingDetailPage } = await import("@/app/writing/[slug]/page");

    await expect(
      WritingDetailPage({
        params: Promise.resolve({ slug: "ship-small" }),
      }),
    ).rejects.toThrow("MDX compile failure");
    expect(mocks.notFound).not.toHaveBeenCalled();
  });
});
