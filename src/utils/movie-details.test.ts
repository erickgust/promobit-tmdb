import { describe, expect, it } from "vitest";
import { toMovieDetails } from "./movie-details";
import type { MovieReq } from "./release-info";

function movieReq(overrides: Partial<MovieReq> = {}): MovieReq {
  return {
    id: 550,
    runtime: 139,
    genres: [{ id: 18, name: "Drama" }],
    title: "Clube da Luta",
    overview: "Sinopse",
    poster_path: "/p.jpg",
    vote_average: 8.43,
    vote_count: 1000,
    recommendations: {
      results: Array.from({ length: 8 }, (_, index) => ({
        id: index,
        title: `Filme ${index}`,
        poster_path: null,
        release_date: "2000-01-01",
      })),
    },
    release_dates: {
      results: [
        {
          iso_3166_1: "BR",
          release_dates: [
            { certification: "18", release_date: "1999-10-29T00:00:00.000Z", type: 3 },
          ],
        },
      ],
    },
    release_date: "1999-10-15",
    production_countries: [{ iso_3166_1: "US" }],
    credits: {
      cast: Array.from({ length: 20 }, (_, index) => ({
        id: index,
        name: `Ator ${index}`,
        character: `Papel ${index}`,
        profile_path: null,
      })),
      crew: [
        { id: 100, name: "Produtor", job: "Producer" },
        { id: 4, name: "David Fincher", job: "Director" },
      ],
    },
    videos: {
      results: [
        { key: "teaser", site: "YouTube", type: "Teaser", iso_639_1: "pt", official: true },
        { key: "abc", site: "YouTube", type: "Trailer", iso_639_1: "pt", official: true },
      ],
    },
    ...overrides,
  };
}

describe("toMovieDetails", () => {
  it("builds the header fields", () => {
    expect(toMovieDetails(movieReq())).toMatchObject({
      id: 550,
      title: "Clube da Luta",
      overview: "Sinopse",
      posterPath: "/p.jpg",
      genres: [{ id: 18, name: "Drama" }],
      ageRestriction: "18",
      country: "BR",
      releaseDate: "29/10/1999",
      duration: "2h 19m",
      userRating: 84,
    });
  });

  it("limits cast to 16 and recommendations to 6", () => {
    const details = toMovieDetails(movieReq());

    expect(details.cast).toHaveLength(16);
    expect(details.cast.map((member) => member.id)).toEqual(
      Array.from({ length: 16 }, (_, i) => i),
    );
    expect(details.recommendations).toHaveLength(6);
  });

  it("keeps only the featured crew", () => {
    expect(toMovieDetails(movieReq()).crew).toEqual([
      { id: 4, name: "David Fincher", roles: "Diretor" },
    ]);
  });

  it("has no release date when TMDB has none", () => {
    const movie = movieReq({ release_date: "", release_dates: { results: [] } });

    expect(toMovieDetails(movie).releaseDate).toBe("");
  });

  it("has no duration when TMDB has no runtime", () => {
    expect(toMovieDetails(movieReq({ runtime: 0 })).duration).toBe("");
  });

  it("shows only minutes under an hour", () => {
    expect(toMovieDetails(movieReq({ runtime: 45 })).duration).toBe("45m");
  });

  it("has no user rating when nobody has voted", () => {
    expect(toMovieDetails(movieReq({ vote_average: 0, vote_count: 0 })).userRating).toBeNull();
  });

  it("picks the trailer key or null", () => {
    expect(toMovieDetails(movieReq()).trailerKey).toBe("abc");
    expect(toMovieDetails(movieReq({ videos: { results: [] } })).trailerKey).toBeNull();
  });

  it("exposes no raw TMDB data", () => {
    expect(Object.keys(toMovieDetails(movieReq())).sort()).toEqual(
      [
        "ageRestriction",
        "cast",
        "country",
        "crew",
        "duration",
        "genres",
        "id",
        "overview",
        "posterPath",
        "recommendations",
        "releaseDate",
        "title",
        "trailerKey",
        "userRating",
      ].sort(),
    );
  });

  it("drops adult recommendations before limiting to 6", () => {
    const results = Array.from({ length: 8 }, (_, index) => ({
      id: index,
      title: `Filme ${index}`,
      poster_path: null,
      release_date: "2000-01-01",
      adult: index < 2,
    }));

    const details = toMovieDetails(movieReq({ recommendations: { results } }));

    expect(details.recommendations.map((item) => item.id)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(Object.keys(details.recommendations[0]).sort()).toEqual([
      "id",
      "poster_path",
      "release_date",
      "title",
    ]);
  });
});
