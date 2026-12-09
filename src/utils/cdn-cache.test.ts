import { describe, expect, it } from "vitest";
import { cdnCacheHeaders } from "./cdn-cache";

describe("cdnCacheHeaders", () => {
  it("caches on the netlify cdn only, serving stale while it revalidates", () => {
    expect(cdnCacheHeaders({ title: "Clube da Luta" }, 3600)).toEqual({
      "Netlify-CDN-Cache-Control": "public, durable, max-age=3600, stale-while-revalidate=3600",
    });
  });

  it("leaves a page uncached when its data failed to load", () => {
    expect(cdnCacheHeaders(undefined, 3600)).toBeUndefined();
  });
});
