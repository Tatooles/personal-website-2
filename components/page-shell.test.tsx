import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageShell } from "@/components/page-shell";

describe("PageShell", () => {
  it("does not claim full viewport height when header and footer are outside main", () => {
    render(
      <PageShell title="About" intro="A little context.">
        <p>Body content</p>
      </PageShell>,
    );

    const main = screen.getByRole("main");

    expect(main.className).not.toContain("min-h-screen");
  });
});
