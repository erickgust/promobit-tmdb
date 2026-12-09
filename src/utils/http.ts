import "@tanstack/react-start/server-only";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";

const baseUrl = "https://api.themoviedb.org/3/";
const requestTimeoutMs = 8000;

function logFailure(path: string, reason: string) {
  console.error(`TMDB request failed: ${reason} for ${path}`);
}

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

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    logFailure(path, String(error));
    throw error;
  }

  if (response.status === 404) {
    throw notFound();
  }

  if (!response.ok) {
    logFailure(path, `HTTP ${response.status}`);
    throw new Error(response.statusText);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    logFailure(path, String(error));
    throw error;
  }

  const result = zodSchema.safeParse(data);

  if (!result.success) {
    console.error(
      `TMDB request failed: unexpected response for ${path}\n${z.prettifyError(result.error)}`,
    );
    throw result.error;
  }

  return result.data;
}
