import { describe, expect, it } from "vitest";
import { cdnCacheHeaders } from "./cdn-cache";

describe("cdnCacheHeaders", () => {
  it("caches on the netlify cdn only, serving stale while it revalidates", () => {
    expect(cdnCacheHeaders(3600)).toEqual({
      "Netlify-CDN-Cache-Control": "public, durable, max-age=3600, stale-while-revalidate=3600",
    });
  });
});
