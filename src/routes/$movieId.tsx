import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { z } from "zod";
import DefaultImage from "@/assets/icons/default.svg?react";
import { CircularProgress } from "@/components/circular-progress";
import { ErrorScreen } from "@/components/error-screen";
import { MovieCard } from "@/components/movie-card";
import { Spinner } from "@/components/spinner";
import type { creditsSchema, movieReqSchema } from "@/services/movies-services";
import { getMovieById } from "@/services/movies-services";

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
    <li className="relative before:absolute before:top-1/2 before:left-2 before:hidden before:h-1 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-white sm:pl-5 sm:before:block">
      {children}
    </li>
  );
}

type ActorProfileProps = {
  name: string;
  character: string;
  image: string;
};

function ActorProfile(props: ActorProfileProps) {
  const isImageNull = props.image.includes("null");

  return (
    <article className="mx-2 inline-block w-48 overflow-hidden rounded-md p-2 shadow-md first:ml-0">
      {!isImageNull ? (
        <img
          src={props.image}
          alt={props.name}
          className="rounded-md object-cover object-center"
          loading="lazy"
        />
      ) : (
        <div className="flex h-66 items-center justify-center rounded-md bg-gray-100">
          <DefaultImage className="w-24" aria-label="No actor image available" />
        </div>
      )}

      <div className="mt-4">
        <strong className="text-lg">{props.name}</strong>
        <p className="overflow-hidden pt-1 text-base text-ellipsis">{props.character}</p>
      </div>
    </article>
  );
}

type MovieReq = z.infer<typeof movieReqSchema>;

type Movie = {
  id: number;
  genres: Array<{
    id: number;
    name: string;
  }>;
  title: string;
  overview: string;
  posterPath: string;
  recommendations: Array<{
    id: number;
    title: string;
    poster_path: string | null;
    release_date: string;
  }>;
  credits: z.infer<typeof creditsSchema>;
  trailer?: {
    key: string;
  };
  ageRestriction: string;
  releaseDate: string;
  country: string;
  duration: string;
  userRating: number;
};

function getReleaseInfo(movie: MovieReq) {
  const brReleaseExists = movie.release_dates.results.find((item) => item.iso_3166_1 === "BR");

  const originalCountry = movie.production_countries[0].iso_3166_1;

  const originalCountryExists = movie.release_dates.results.find(
    (item) => item.iso_3166_1 === originalCountry,
  );

  if (brReleaseExists) {
    return { ...brReleaseExists.release_dates[0], country: "BR" };
  }

  if (originalCountryExists) {
    return {
      ...originalCountryExists.release_dates[0],
      release_date: movie.release_date,
      country: originalCountry,
    };
  }

  return { certification: "L", release_date: movie.release_date, country: originalCountry };
}

function movieQueryOptions(movieId: string) {
  return queryOptions({
    queryKey: ["movie", movieId],
    queryFn: async (): Promise<Movie> => {
      const movie = await getMovieById({ data: movieId });

      const releaseInfo = getReleaseInfo(movie);

      const releaseDate = new Date(releaseInfo.release_date).toLocaleDateString("pt-BR", {
        timeZone: "UTC",
      });

      const duration = Math.floor(movie.runtime / 60) + "h " + (movie.runtime % 60) + "m";

      return {
        id: movie.id,
        genres: movie.genres,
        title: movie.title,
        overview: movie.overview,
        posterPath: movie.poster_path,
        recommendations: movie.recommendations.results.slice(0, 6),
        credits: movie.credits,
        trailer: movie.videos.results.find((item) => item.type === "Trailer"),
        ageRestriction: releaseInfo.certification,
        country: releaseInfo.country,
        releaseDate,
        duration,
        userRating: Math.round(movie.vote_average * 10),
      };
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export const Route = createFileRoute("/$movieId")({
  loader: ({ context: { queryClient }, params }) =>
    queryClient.ensureQueryData(movieQueryOptions(params.movieId)),
  head: ({ loaderData }) => (loaderData ? { meta: [{ title: `${loaderData.title} - TMDB` }] } : {}),
  component: MovieDetails,
  pendingComponent: MovieDetailsPending,
  pendingMs: 0,
  errorComponent: ErrorScreen,
});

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

  const topCast = movieData.credits.cast.slice(0, 16);
  const topCrewMembers = movieData.credits.crew.slice(0, 5);
  const hasRecommendations = movieData.recommendations.length > 0;

  return (
    <main>
      <header className="bg-[#2e1065] p-4 py-16 text-white sm:max-h-144">
        <div className="mx-auto w-full max-w-7xl items-start gap-8 sm:flex">
          <img
            src={`https://image.tmdb.org/t/p/w600_and_h900_bestv2${movieData.posterPath}`}
            alt="Poster"
            className="mx-auto my-9 w-44 max-w-sm rounded-lg object-cover object-center drop-shadow-md sm:my-0 sm:w-96"
          />

          <div className="w-full">
            <h1 className="mb-2 text-3xl font-bold">{movieData.title}</h1>

            <div>
              <ul className="flex flex-col flex-wrap gap-2 text-base font-normal sm:flex-row sm:gap-0">
                <li className="flex h-min w-min items-center rounded-sm border border-gray-400 p-1 leading-none whitespace-nowrap text-gray-400">
                  {movieData.ageRestriction || "G"}
                </li>

                <ListItem>
                  {movieData.releaseDate} ({movieData.country})
                </ListItem>

                <ListItem>{movieData.genres.map((genre) => genre.name).join(", ")}</ListItem>

                <ListItem>{movieData.duration}</ListItem>
              </ul>

              <div className="my-8 flex w-60 items-center justify-start gap-1">
                <CircularProgress size={75} percent={movieData.userRating ?? 0} />
                <span className="inline-block text-base">Avaliação dos usuários</span>
              </div>

              <div>
                {!!movieData.overview && <h2 className="mb-4 text-xl font-bold">Sinopse</h2>}

                <p className="text-base">{movieData.overview}</p>
              </div>

              <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(100px,1fr))] gap-6">
                {topCrewMembers?.map((crewMember) => (
                  <CrewInfo
                    key={crewMember.id + crewMember.job}
                    name={crewMember.name}
                    role={crewMember.job}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-11 max-w-7xl px-4 sm:mt-20">
        <section>
          <h2 className="mb-4 text-2xl font-bold sm:mb-6">Elenco</h2>

          <div className="overflow-x-auto whitespace-nowrap">
            {topCast.map((actor) => (
              <ActorProfile
                key={actor.id}
                name={actor.name}
                character={actor.character}
                image={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
              />
            ))}
          </div>
        </section>

        {!!movieData.trailer && (
          <section className="mt-12 sm:mt-16">
            <h2 className="mb-4 text-2xl font-bold sm:mb-6">Trailer</h2>

            <div className="mt-4 aspect-video max-w-5xl">
              <iframe
                src={`https://www.youtube.com/embed/${movieData.trailer.key}`}
                title="YouTube video player"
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
                  poster={`https://image.tmdb.org/t/p/w500${recommendation.poster_path}`}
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
