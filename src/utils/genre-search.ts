import { z } from "zod";

export const genreIdsSchema = z.array(z.number().int().positive()).max(30);

export const homeSearchSchema = z.object({
  genres: z
    .preprocess((value) => (genreIdsSchema.safeParse(value).success ? value : []), genreIdsSchema)
    .default([]),
});
