import "@tanstack/react-start/server-only";
import { notFound } from "@tanstack/react-router";
import type { z } from "zod";

const baseUrl = "https://api.themoviedb.org/3/";

export async function get<T>(
  zodSchema: z.ZodType<T>,
  path: string,
  query: Record<string, string> = {},
): Promise<T> {
  const token = process.env.TMDB_API_READ_TOKEN;

  if (!token) {
    console.error("TMDB request failed: TMDB_API_READ_TOKEN is not set");
    throw new Error("TMDB_API_READ_TOKEN is not set");
  }

  const url = new URL(path, baseUrl);

  for (const [key, value] of Object.entries(query)) {
    url.searchParams.append(key, value);
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 404) {
    throw notFound();
  }

  if (!response.ok) {
    console.error(`TMDB request failed: HTTP ${response.status} for ${path}`);
    throw new Error(response.statusText);
  }

  const data: unknown = await response.json();

  return zodSchema.parse(data);
}
