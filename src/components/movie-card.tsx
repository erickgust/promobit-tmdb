import { Link } from "@tanstack/react-router";

import DefaultImage from "@/assets/icons/default.svg?react";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const parts = Object.fromEntries(
    dateFormatter.formatToParts(parsed).map((part) => [part.type, part.value]),
  );

  return `${parts.day} ${parts.month.replace(".", "")} ${parts.year}`;
}

type MovieCardProps = {
  title: string;
  date: string;
  poster: string;
  id: number;
};

export function MovieCard({ title, date, poster, id }: MovieCardProps) {
  const isPosterNull = poster.includes("null");

  return (
    <article className="inline-block w-39 sm:w-44">
      <Link to="/$movieId" params={{ movieId: String(id) }}>
        {!isPosterNull ? (
          <img
            src={poster}
            alt={title}
            className="h-58 rounded-sm object-cover object-center sm:h-66"
          />
        ) : (
          <div className="flex h-58 items-center justify-center rounded-sm bg-gray-100 sm:h-66">
            <DefaultImage className="w-24 sm:w-28" aria-label="No poster available" />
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
