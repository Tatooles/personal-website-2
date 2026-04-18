import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "font-geist-sans" }),
  Geist_Mono: () => ({ variable: "font-geist-mono" }),
}));

import RootLayout from "@/app/layout";
import { PageShell } from "@/components/page-shell";

describe("PageShell", () => {
  it("uses flex growth instead of claiming the full viewport height directly", () => {
    render(
      <PageShell title="About" intro="A little context.">
        <p>Body content</p>
      </PageShell>,
    );

    const main = screen.getByRole("main");

    expect(main.className).not.toContain("min-h-screen");
    expect(main.className).toContain("flex-1");
  });

  it("relies on the root layout body to provide the flex column viewport shell", () => {
    const layout = RootLayout({
      children: <div>Body content</div>,
    }) as ReactElement;
    const body = layout.props.children as ReactElement;

    expect(body.props.className).toContain("flex");
    expect(body.props.className).toContain("min-h-screen");
    expect(body.props.className).toContain("flex-col");
  });
});
