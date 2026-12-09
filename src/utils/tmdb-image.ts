const imageBaseUrl = "https://image.tmdb.org/t/p/";
const posterWidths = [185, 342, 500];

export function tmdbImageUrl(size: string, path: string) {
  return `${imageBaseUrl}${size}${path}`;
}

export function tmdbPosterSrcSet(path: string) {
  return posterWidths.map((width) => `${tmdbImageUrl(`w${width}`, path)} ${width}w`).join(", ");
}
