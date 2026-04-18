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

describe("WritingDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders compiled content for an existing writing slug", async () => {
    getEntry.mockResolvedValue({
      title: "Ship Small",
      summary: "Why smaller launches matter.",
      slug: "ship-small",
      content: "Ship Small body",
    });
    renderMdx.mockResolvedValue(<p>Compiled Writing</p>);

    const { default: WritingDetailPage } = await import("@/app/writing/[slug]/page");
    const page = await WritingDetailPage({
      params: Promise.resolve({ slug: "ship-small" }),
    });

    expect(getEntry).toHaveBeenCalledWith("writing", "ship-small");
    expect(renderMdx).toHaveBeenCalledWith("Ship Small body");
    expect(page).toBeTruthy();
  });

  it("calls notFound for a missing writing slug", async () => {
    getEntry.mockRejectedValue(
      new Error('Missing content entry "missing-writing" in "writing"'),
    );

    const { default: WritingDetailPage } = await import("@/app/writing/[slug]/page");

    await expect(
      WritingDetailPage({
        params: Promise.resolve({ slug: "missing-writing" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("lets MDX rendering errors bubble instead of converting them to 404s", async () => {
    getEntry.mockResolvedValue({
      title: "Ship Small",
      summary: "Why smaller launches matter.",
      slug: "ship-small",
      content: "Broken Writing",
    });
    renderMdx.mockRejectedValue(new Error("MDX compile failure"));

    const { default: WritingDetailPage } = await import("@/app/writing/[slug]/page");

    await expect(
      WritingDetailPage({
        params: Promise.resolve({ slug: "ship-small" }),
      }),
    ).rejects.toThrow("MDX compile failure");
    expect(notFound).not.toHaveBeenCalled();
  });
});
