import { Link } from "@tanstack/react-router";

import DefaultImage from "@/assets/icons/default.svg?react";
import { formatDate } from "@/utils/format-date";
import { tmdbImageUrl, tmdbPosterSrcSet } from "@/utils/tmdb-image";

type MovieCardProps = {
  title: string;
  date: string;
  posterPath: string | null;
  id: number;
};

export function MovieCard({ title, date, posterPath, id }: MovieCardProps) {
  return (
    <article className="inline-block w-39 sm:w-44">
      <Link to="/$movieId" params={{ movieId: String(id) }}>
        {posterPath !== null ? (
          <img
            src={tmdbImageUrl("w342", posterPath)}
            srcSet={tmdbPosterSrcSet(posterPath)}
            sizes="(min-width: 640px) 176px, 156px"
            alt=""
            loading="lazy"
            className="h-58 rounded-sm object-cover object-center sm:h-66"
          />
        ) : (
          <div className="flex h-58 items-center justify-center rounded-sm bg-gray-100 sm:h-66">
            <DefaultImage className="w-24 sm:w-28" aria-label="Pôster indisponível" />
          </div>
        )}

        <div className="mt-2 flex flex-col">
          <strong className="text-sm sm:text-base">{title}</strong>

          <span className="text-xs font-bold text-gray-500 uppercase sm:text-sm">
            {formatDate(date)}
          </span>
        </div>
      </Link>
    </article>
  );
}
