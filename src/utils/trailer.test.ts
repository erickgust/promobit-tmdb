import { describe, expect, it } from "vitest";
import type { Video } from "./trailer";
import { selectTrailer } from "./trailer";

function video(overrides: Partial<Video> = {}): Video {
  return {
    key: "k",
    site: "YouTube",
    type: "Trailer",
    iso_639_1: "pt",
    official: true,
    ...overrides,
  };
}

describe("selectTrailer", () => {
  it("prefers Portuguese over English", () => {
    expect(selectTrailer([video({ key: "en", iso_639_1: "en" }), video({ key: "pt" })])).toBe("pt");
  });

  it("falls back to English", () => {
    expect(selectTrailer([video({ key: "en", iso_639_1: "en" })])).toBe("en");
  });

  it("ranks language above official", () => {
    const videos = [
      video({ key: "en-official", iso_639_1: "en", official: true }),
      video({ key: "pt-unofficial", official: false }),
    ];

    expect(selectTrailer(videos)).toBe("pt-unofficial");
  });

  it("prefers official within a language, treating a missing flag as false", () => {
    expect(
      selectTrailer([video({ key: "fan", official: false }), video({ key: "official" })]),
    ).toBe("official");
    expect(
      selectTrailer([video({ key: "unflagged", official: undefined }), video({ key: "official" })]),
    ).toBe("official");
  });

  it("keeps TMDB order on ties", () => {
    expect(selectTrailer([video({ key: "a" }), video({ key: "b" })])).toBe("a");
  });

  it("ignores videos that are not on YouTube", () => {
    expect(selectTrailer([video({ key: "vimeo", site: "Vimeo" })])).toBeNull();
  });

  it("ignores videos that are not trailers", () => {
    expect(selectTrailer([video({ key: "teaser", type: "Teaser" })])).toBeNull();
  });

  it("ignores other languages", () => {
    expect(selectTrailer([video({ key: "es", iso_639_1: "es" })])).toBeNull();
  });

  it("returns null for no videos", () => {
    expect(selectTrailer([])).toBeNull();
  });
});
