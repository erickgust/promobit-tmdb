import type { FeaturedCrewMember } from "./featured-crew";
import { selectFeaturedCrew } from "./featured-crew";
import type { MovieReq } from "./release-info";
import { getReleaseInfo } from "./release-info";
import { selectTrailer } from "./trailer";

export type MovieDetails = {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  genres: Array<{ id: number; name: string }>;
  cast: Array<{ id: number; name: string; character: string; profile_path: string | null }>;
  crew: Array<FeaturedCrewMember>;
  recommendations: Array<{
    id: number;
    title: string;
    poster_path: string | null;
    release_date: string;
  }>;
  trailerKey: string | null;
  ageRestriction: string;
  releaseDate: string;
  country: string;
  duration: string;
  userRating: number | null;
};

export function toMovieDetails(movie: MovieReq): MovieDetails {
  const releaseInfo = getReleaseInfo(movie);

  const parsedReleaseDate = new Date(releaseInfo.release_date);
  const releaseDate = Number.isNaN(parsedReleaseDate.getTime())
    ? ""
    : parsedReleaseDate.toLocaleDateString("pt-BR", { timeZone: "UTC" });

  const { runtime } = movie;
  let duration = `${Math.floor(runtime / 60)}h ${runtime % 60}m`;
  if (runtime <= 0) {
    duration = "";
  } else if (runtime < 60) {
    duration = `${runtime}m`;
  }

  return {
    id: movie.id,
    genres: movie.genres,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    cast: movie.credits.cast.slice(0, 16),
    crew: selectFeaturedCrew(movie.credits.crew),
    recommendations: movie.recommendations.results
      .filter((recommendation) => recommendation.adult !== true)
      .slice(0, 6)
      .map(({ id, title, poster_path, release_date }) => ({
        id,
        title,
        poster_path,
        release_date,
      })),
    trailerKey: selectTrailer(movie.videos.results),
    ageRestriction: releaseInfo.certification,
    country: releaseInfo.country,
    releaseDate,
    duration,
    userRating: movie.vote_count === 0 ? null : Math.round(movie.vote_average * 10),
  };
}
