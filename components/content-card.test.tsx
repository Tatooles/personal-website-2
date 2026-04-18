import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContentCard } from "@/components/content-card";

describe("ContentCard", () => {
  it("renders title, summary, and destination link", () => {
    render(
      <ContentCard
        href="/projects/alpha-launch"
        title="Alpha Launch"
        summary="First release of the platform."
        meta="2026"
      />,
    );

    expect(screen.getByRole("link", { name: /Alpha Launch/i })).toHaveAttribute(
      "href",
      "/projects/alpha-launch",
    );
    expect(screen.getByText("First release of the platform.")).toBeInTheDocument();
    expect(screen.getByText("2026")).toBeInTheDocument();
  });
});
