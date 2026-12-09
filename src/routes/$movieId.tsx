import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import DefaultImage from "@/assets/icons/default.svg?react";
import { CircularProgress } from "@/components/circular-progress";
import { ErrorScreen } from "@/components/error-screen";
import { MovieCard } from "@/components/movie-card";
import { Spinner } from "@/components/spinner";
import { getMovieById, movieIdSchema } from "@/services/movies-services";
import { cdnCacheHeaders } from "@/utils/cdn-cache";
import { tmdbImageUrl } from "@/utils/tmdb-image";

type CrewInfoProps = {
  name: string;
  role: string;
};

function CrewInfo(props: CrewInfoProps) {
  return (
    <div className="text-base">
      <strong>{props.name}</strong>
      <p className="text-sm">{props.role}</p>
    </div>
  );
}

type ListItemProps = {
  children: React.ReactNode;
};

function ListItem({ children }: ListItemProps) {
  return (
    <li className="relative before:absolute before:top-1/2 before:left-2 before:hidden before:h-1 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-white sm:pl-5 sm:before:block sm:first:pl-0 sm:first:before:hidden">
      {children}
    </li>
  );
}

type ActorProfileProps = {
  name: string;
  character: string;
  profilePath: string | null;
};

function ActorProfile(props: ActorProfileProps) {
  return (
    <article className="mx-2 inline-block w-48 overflow-hidden rounded-md p-2 shadow-md first:ml-0">
      {props.profilePath !== null ? (
        <img
          src={tmdbImageUrl("w185", props.profilePath)}
          alt={props.name}
          className="rounded-md object-cover object-center"
          loading="lazy"
        />
      ) : (
        <div className="flex h-66 items-center justify-center rounded-md bg-gray-100">
          <DefaultImage className="w-24" aria-label="Foto indisponível" />
        </div>
      )}

      <div className="mt-4">
        <strong className="text-lg">{props.name}</strong>
        <p className="overflow-hidden pt-1 text-base text-ellipsis">{props.character}</p>
      </div>
    </article>
  );
}

function movieQueryOptions(movieId: string) {
  return queryOptions({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieById({ data: movieId }),
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export const Route = createFileRoute("/$movieId")({
  loader: ({ context: { queryClient }, params }) => {
    if (!movieIdSchema.safeParse(params.movieId).success) {
      throw notFound();
    }

    return queryClient.ensureQueryData(movieQueryOptions(params.movieId));
  },
  head: ({ loaderData }) => (loaderData ? { meta: [{ title: `${loaderData.title} - TMDB` }] } : {}),
  headers: ({ loaderData }) => cdnCacheHeaders(loaderData, 60 * 60 * 24),
  component: MovieDetails,
  pendingComponent: MovieDetailsPending,
  pendingMs: 0,
  errorComponent: MovieError,
});

function MovieError() {
  const router = useRouter();

  return <ErrorScreen onRetry={() => void router.invalidate()} />;
}

function MovieDetailsPending() {
  return (
    <div className="flex h-[calc(100vh-51px)] items-center justify-center">
      <Spinner />
    </div>
  );
}

function MovieDetails() {
  const { movieId } = Route.useParams();
  const { data: movieData } = useSuspenseQuery(movieQueryOptions(movieId));

  const hasRecommendations = movieData.recommendations.length > 0;

  return (
    <main>
      <header className="bg-[#2e1065] p-4 py-16 text-white sm:max-h-144">
        <div className="mx-auto w-full max-w-7xl items-start gap-8 sm:flex">
          {movieData.posterPath ? (
            <img
              src={tmdbImageUrl("w600_and_h900_bestv2", movieData.posterPath)}
              alt={`Pôster de ${movieData.title}`}
              className="mx-auto my-9 w-44 max-w-sm rounded-lg object-cover object-center drop-shadow-md sm:my-0 sm:w-96"
            />
          ) : (
            <div className="mx-auto my-9 flex aspect-2/3 w-44 max-w-sm items-center justify-center rounded-lg bg-gray-100 drop-shadow-md sm:my-0 sm:w-96">
              <DefaultImage className="w-24" aria-label="Pôster indisponível" />
            </div>
          )}

          <div className="w-full">
            <h1 className="mb-2 text-3xl font-bold">{movieData.title}</h1>

            <div>
              <ul className="flex flex-col flex-wrap gap-2 text-base font-normal sm:flex-row sm:gap-0">
                {movieData.ageRestriction !== "" && (
                  <li className="flex h-min w-min items-center rounded-sm border border-gray-400 p-1 leading-none whitespace-nowrap text-gray-400">
                    {movieData.ageRestriction}
                  </li>
                )}

                {movieData.releaseDate !== "" && (
                  <ListItem>
                    {movieData.releaseDate}
                    {movieData.country ? ` (${movieData.country})` : ""}
                  </ListItem>
                )}

                {movieData.genres.length > 0 && (
                  <ListItem>{movieData.genres.map((genre) => genre.name).join(", ")}</ListItem>
                )}

                {movieData.duration !== "" && <ListItem>{movieData.duration}</ListItem>}
              </ul>

              {movieData.userRating !== null && (
                <div className="my-8 flex w-60 items-center justify-start gap-1">
                  <CircularProgress size={75} percent={movieData.userRating} />
                  <span className="inline-block text-base">Avaliação dos usuários</span>
                </div>
              )}

              <div>
                {!!movieData.overview && <h2 className="mb-4 text-xl font-bold">Sinopse</h2>}

                <p className="text-base">{movieData.overview}</p>
              </div>

              {movieData.crew.length > 0 && (
                <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(100px,1fr))] gap-6">
                  {movieData.crew.map((crewMember) => (
                    <CrewInfo key={crewMember.id} name={crewMember.name} role={crewMember.roles} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-11 max-w-7xl px-4 sm:mt-20">
        {movieData.cast.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold sm:mb-6">Elenco</h2>

            <div className="overflow-x-auto whitespace-nowrap">
              {movieData.cast.map((actor) => (
                <ActorProfile
                  key={actor.id}
                  name={actor.name}
                  character={actor.character}
                  profilePath={actor.profile_path}
                />
              ))}
            </div>
          </section>
        )}

        {!!movieData.trailerKey && (
          <section className="mt-12 sm:mt-16">
            <h2 className="mb-4 text-2xl font-bold sm:mb-6">Trailer</h2>

            <div className="mt-4 aspect-video max-w-5xl">
              <iframe
                src={`https://www.youtube.com/embed/${movieData.trailerKey}`}
                title={`Trailer de ${movieData.title}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                className="h-full w-full"
              />
            </div>
          </section>
        )}

        {hasRecommendations && (
          <section className="mt-12 sm:mt-16">
            <h2 className="mb-4 text-2xl font-bold sm:mb-6">Recomendações</h2>

            <div className="flex flex-wrap gap-4 sm:gap-8">
              {movieData.recommendations.map((recommendation) => (
                <MovieCard
                  key={recommendation.id}
                  date={recommendation.release_date}
                  posterPath={recommendation.poster_path}
                  title={recommendation.title}
                  id={recommendation.id}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
