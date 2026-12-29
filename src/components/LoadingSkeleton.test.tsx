import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LoadingSkeleton } from "./LoadingSkeleton";

describe("LoadingSkeleton", () => {
  it("announces the loading state and hides the decorative court", () => {
    const markup = renderToStaticMarkup(<LoadingSkeleton />);

    expect(markup).toContain('role="status"');
    expect(markup).toContain("Loading courts…");
    expect(markup).toMatch(/<svg[^>]*aria-hidden="true"/);
  });
});
