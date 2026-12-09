import { describe, expect, it } from "vitest";
import type { MovieReq } from "./release-info";
import { getReleaseInfo } from "./release-info";

function movieReq(overrides: Partial<MovieReq> = {}): MovieReq {
  return {
    id: 1,
    runtime: 120,
    genres: [],
    title: "Filme",
    overview: "",
    poster_path: "/poster.jpg",
    vote_average: 7,
    recommendations: { results: [] },
    release_dates: { results: [] },
    release_date: "1999-10-15",
    production_countries: [{ iso_3166_1: "US" }],
    credits: { cast: [], crew: [] },
    videos: { results: [] },
    ...overrides,
  };
}

const brRelease = {
  iso_3166_1: "BR",
  release_dates: [{ certification: "16", release_date: "1999-10-29T00:00:00.000Z" }],
};

const usRelease = {
  iso_3166_1: "US",
  release_dates: [{ certification: "R", release_date: "1999-10-15T00:00:00.000Z" }],
};

describe("getReleaseInfo", () => {
  it("prefers the BR release when present", () => {
    const movie = movieReq({ release_dates: { results: [brRelease, usRelease] } });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "16",
      release_date: "1999-10-29T00:00:00.000Z",
      country: "BR",
    });
  });

  it("falls back to the origin country release when there is no BR release", () => {
    const movie = movieReq({ release_dates: { results: [usRelease] } });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "R",
      release_date: "1999-10-15",
      country: "US",
    });
  });

  it("defaults to certification L when no release matches", () => {
    expect(getReleaseInfo(movieReq())).toEqual({
      certification: "L",
      release_date: "1999-10-15",
      country: "US",
    });
  });

  it("does not throw when the movie has no production countries", () => {
    const movie = movieReq({ production_countries: [] });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "L",
      release_date: "1999-10-15",
      country: "",
    });
  });

  it("still returns the BR release when the movie has no production countries", () => {
    const movie = movieReq({
      production_countries: [],
      release_dates: { results: [brRelease, usRelease] },
    });

    expect(getReleaseInfo(movie).country).toBe("BR");
  });
});
