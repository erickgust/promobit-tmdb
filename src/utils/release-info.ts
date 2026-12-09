import type { z } from "zod";
import type { movieReqSchema } from "@/services/movies-services";

export type MovieReq = z.infer<typeof movieReqSchema>;

export function getReleaseInfo(movie: MovieReq) {
  const brReleaseExists = movie.release_dates.results.find((item) => item.iso_3166_1 === "BR");

  const originalCountry = movie.production_countries.at(0)?.iso_3166_1 ?? "";

  const originalCountryExists =
    originalCountry === ""
      ? undefined
      : movie.release_dates.results.find((item) => item.iso_3166_1 === originalCountry);

  if (brReleaseExists) {
    return { ...brReleaseExists.release_dates[0], country: "BR" };
  }

  if (originalCountryExists) {
    return {
      ...originalCountryExists.release_dates[0],
      release_date: movie.release_date,
      country: originalCountry,
    };
  }

  return { certification: "L", release_date: movie.release_date, country: originalCountry };
}
