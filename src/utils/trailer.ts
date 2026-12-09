export type Video = {
  key: string;
  site: string;
  type: string;
  iso_639_1: string;
  official?: boolean;
};

const languageRank = ["pt", "en"];

export function selectTrailer(videos: Array<Video>): string | null {
  const candidates = videos.filter(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      languageRank.includes(video.iso_639_1),
  );

  candidates.sort(
    (a, b) =>
      languageRank.indexOf(a.iso_639_1) - languageRank.indexOf(b.iso_639_1) ||
      Number(b.official === true) - Number(a.official === true),
  );

  return candidates[0]?.key ?? null;
}
