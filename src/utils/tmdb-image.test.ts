import { describe, expect, it } from "vitest";
import { tmdbImageUrl, tmdbPosterSrcSet } from "./tmdb-image";

describe("tmdbImageUrl", () => {
  it("builds the url of an image at a tmdb size", () => {
    expect(tmdbImageUrl("w185", "/abc.jpg")).toBe("https://image.tmdb.org/t/p/w185/abc.jpg");
  });
});

describe("tmdbPosterSrcSet", () => {
  it("offers the poster widths a card can use", () => {
    expect(tmdbPosterSrcSet("/abc.jpg")).toBe(
      "https://image.tmdb.org/t/p/w185/abc.jpg 185w, https://image.tmdb.org/t/p/w342/abc.jpg 342w, https://image.tmdb.org/t/p/w500/abc.jpg 500w",
    );
  });
});
