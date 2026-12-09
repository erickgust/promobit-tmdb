import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  stripSearchParams,
  useLocation,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { Genres } from "@/components/genres";
import { MovieCard } from "@/components/movie-card";
import { Spinner } from "@/components/spinner";
import { listGenres } from "@/services/genres-services";
import { listMovies } from "@/services/movies-services";
import { cdnCacheHeaders } from "@/utils/cdn-cache";
import { homeSearchSchema } from "@/utils/genre-search";
import { toggleGenre } from "@/utils/toggle-genre";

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
  validateSearch: homeSearchSchema,
  search: { middlewares: [stripSearchParams({ genres: [] })] },
  loaderDeps: ({ search }) => ({ genres: search.genres }),
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(genresQueryOptions()),
      queryClient.ensureQueryData(moviesQueryOptions(deps.genres)),
    ]),
  headers: ({ loaderData }) => (loaderData ? cdnCacheHeaders(60 * 60) : undefined),
  component: Home,
  errorComponent: MoviesError,
});

function MoviesError() {
  const router = useRouter();

  return (
    <div className="mt-10 flex flex-col items-center gap-2">
      <p>Não foi possível obter os filmes</p>
      <button
        type="button"
        className="text-blue-500 hover:underline"
        onClick={() => void router.invalidate()}
      >
        Tentar novamente
      </button>
      <Link to="/" search={{ genres: [] }} className="text-blue-500 hover:underline">
        Limpar filtros
      </Link>
    </div>
  );
}

function Home() {
  const { genres: selectedGenres } = Route.useSearch();
  const requestedGenres = useLocation({
    select: (location) => homeSearchSchema.parse(location.search).genres,
  });
  const isLoading = useRouterState({ select: (state) => state.isLoading });
  const navigate = Route.useNavigate();

  const { data } = useSuspenseQuery(moviesQueryOptions(selectedGenres));
  const { data: genresData } = useSuspenseQuery(genresQueryOptions());

  const genres = genresData.genres;
  const movies = data.results;

  function handleSelectedGenre(id: number) {
    void navigate({
      search: (previous) => ({ genres: toggleGenre(homeSearchSchema.parse(previous).genres, id) }),
      replace: true,
      resetScroll: false,
    });
  }

  return (
    <main>
      <Genres
        genres={genres}
        selectedGenres={requestedGenres}
        onSelectedGenre={handleSelectedGenre}
      />

      {isLoading ? (
        <div className="mt-10 flex items-center justify-center">
          <Spinner />
        </div>
      ) : movies.length === 0 ? (
        <p className="mt-10 text-center">Nenhum filme encontrado com esses gêneros</p>
      ) : (
        <section className="mx-auto flex max-w-7xl flex-wrap justify-center gap-4 px-4 py-8 sm:gap-8">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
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
