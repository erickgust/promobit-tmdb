import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Genres } from "@/components/genres";
import { MovieCard } from "@/components/movie-card";
import { Spinner } from "@/components/spinner";
import { listGenres } from "@/services/genres-services";
import { listMovies } from "@/services/movies-services";

function genresQueryOptions() {
  return queryOptions({
    queryKey: ["genres"],
    queryFn: () => listGenres(),
    staleTime: 1000 * 60 * 60 * 24 * 7,
  });
}

function moviesQueryOptions(genres: Array<number>) {
  return queryOptions({
    queryKey: ["movies", genres],
    queryFn: () => listMovies({ data: genres }),
    staleTime: 1000 * 60 * 60,
  });
}

export const Route = createFileRoute("/")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(genresQueryOptions()),
      queryClient.ensureQueryData(moviesQueryOptions([])),
    ]),
  component: Home,
  errorComponent: MoviesError,
});

function MoviesError() {
  return <div>Não foi possível obter os filmes</div>;
}

function Home() {
  const [selectedGenres, setSelectedGenres] = useState<Array<number>>([]);

  const { data, isError, isPending } = useQuery(moviesQueryOptions(selectedGenres));
  const { data: genresData } = useSuspenseQuery(genresQueryOptions());

  if (isError) {
    return <MoviesError />;
  }

  const genres = genresData.genres;
  const movies = data?.results;
  const hasMovies = !isPending && !!movies?.length;

  function handleSelectedGenre(id: number) {
    const alreadySelected = selectedGenres.includes(id);

    if (alreadySelected) {
      const filteredGenres = selectedGenres.filter((item) => item !== id);

      setSelectedGenres(filteredGenres);
    } else {
      setSelectedGenres((prevState) => {
        return [...prevState, id].sort((a, b) => a - b);
      });
    }
  }

  return (
    <main>
      <Genres
        genres={genres}
        selectedGenres={selectedGenres}
        onSelectedGenre={handleSelectedGenre}
      />

      {isPending && (
        <div className="mt-10 flex items-center justify-center">
          <Spinner />
        </div>
      )}

      {hasMovies && (
        <section className="mx-auto flex max-w-7xl flex-wrap justify-center gap-4 px-4 py-8 sm:gap-8">
          {movies.map((movie) => (
            <MovieCard
              key={movie.title}
              date={movie.release_date}
              poster={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              title={movie.title}
              id={movie.id}
            />
          ))}
        </section>
      )}
    </main>
  );
}
