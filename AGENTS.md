# AGENTS.md

A React single-page app that lets you browse TMDB movies. You can filter popular movies by genre and open a details page with cast, crew, trailer and recommendations. The UI text is in Brazilian Portuguese (pt-BR).

## Stack

- React 18 + TypeScript (strict), built with Vite 4
- React Router 6 (`createBrowserRouter`) and TanStack Query 4
- Zod validates every API response
- Tailwind CSS 4 is the only styling; there are no CSS modules or CSS-in-JS. Config is CSS-first in `src/index.css` (no `tailwind.config`); the default spacing scale covers sizes like `w-39`. oxfmt sorts class names.
- SVGs are imported as components through `vite-plugin-svgr` v2: `import { ReactComponent as Icon } from '@/assets/icons/x.svg'`
- Package manager: **bun** (`bun.lock`). Don't use npm or yarn.

## Commands

```sh
bun install
bun run dev          # Vite dev server
bun run lint         # oxlint (react, import, tanstack query exhaustive-deps)
bun run lint:fix
bun run format       # oxfmt, writes changes
bun run format:check
bun run type-check   # tsc --noEmit
bun run build        # tsc && vite build -> dist/
```

There is no test suite. Treat a change as done when `bun run format:check`, `bun run lint`, `bun run type-check` and `bun run build` all pass. A lefthook pre-commit hook (`lefthook.yml`) formats and lints the staged files (re-staging fixes), then type-checks the project.

## Environment

Put `VITE_TMDB_API_KEY` in `.env.local` (gitignored); `.env.example` shows the format. The value is a TMDB **API Read Access Token**, sent as `Authorization: Bearer`, not the v3 API key. It is typed in `src/@types/env.d.ts`. Never commit it.

## Layout

```
src/
  main.tsx              mounts <App/> on [data-js="root"]
  app.tsx               QueryClient + router: "/" -> Home, "/:movieId" -> MovieDetails, both under Root
  pages/                route components (root, home, movie-details)
  components/           presentational components
  services/             Zod schemas + TMDB calls, exported as `xService` objects
  utils/http.ts         get(schema, path, query): fetch + Bearer auth + zod parse
  @types/               env and svg declarations
  assets/icons/         SVGs
public/_redirects       Netlify SPA fallback (deploy target is Netlify)
```

## How to add things

- **New TMDB endpoint:** define a Zod schema in `src/services/*-services.ts`, call `get(schema, path, query)` and add the function to that file's service object. Pass `language: 'pt-BR'` in the query, as the existing calls do. Derive types with `z.infer`; don't hand-write response types.
- **Data fetching in components:** use `useQuery` with object syntax and a `queryKey` that includes every variable the `queryFn` uses. ESLint enforces both rules. Set an explicit `staleTime`.
- **Images:** build URLs from `https://image.tmdb.org/t/p/<size><path>`. `poster_path` and `profile_path` can be null, so handle that case (see `ActorProfile` in `movie-details.tsx`).
- **Routes:** add them to the `children` of the `Root` route in `app.tsx`.

## Code style

oxfmt owns formatting with its defaults (semicolons, double quotes, trailing commas); don't format by hand, run `bun run format`. Configs: `.oxfmtrc.json`, `.oxlintrc.json`.

- File names in kebab-case, components in PascalCase
- Named exports only (`export function X`); no default exports
- Import with the `@/` alias (`@/components/...`), not long relative paths
- Use `type` for props (`type XProps = {...}`)
- User-facing strings in pt-BR

## Commits

Use Conventional Commits with an optional scope, e.g. `feat(genre-item): ...`, `fix: ...`.
