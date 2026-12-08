import { createServerFn } from "@tanstack/react-start";
import { get } from "@/utils/http";
import { z } from "zod";

const genresSchema = z.object({
  genres: z.array(
    z.object({
      name: z.string(),
      id: z.number(),
    }),
  ),
});

export type GenreList = z.infer<typeof genresSchema>["genres"];

export const listGenres = createServerFn({ method: "GET" }).handler(() => {
  const query = {
    language: "pt-BR",
  };

  return get(genresSchema, "genre/movie/list", query);
});
