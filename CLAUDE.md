# Repository conventions

- English is the repository language: code, comments, docs, tests, commit messages.
- User-facing copy (site, Setup Wizard, admin labels) is Vietnamese.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org):
  `type(scope): summary`, imperative mood, lower case, no trailing period.
  Types: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore`.
  Reference the Linear issue in the footer, e.g. `Refs: DIN-25`.
- Schema changes go through migrations only (`pnpm migrate:create`).
- Before pushing: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
- The repository is public: no secrets, no paid product files.

## Shared coding standard

Common to tdb-web, tdb-platform and authwright. Source: the Linear document "Chuẩn code chung" (team DIN).

1. OAuth callback routes are `/api/auth/callback/{provider}` (as in better-auth).
2. Organise by `features/<name>/`; each feature exports through a single entry (`index.ts`).
3. Dependencies point one way: `app` / `routes` → `features` → `shared` → `lib`.
4. Routes stay thin; logic lives in services.
5. Environment variables are read in one config file only.
6. Code, comments and commits are in English.

Current state: rules 1, 2 and 3 are met and ESLint enforces rule 3. Rules 4 and 5 are not met yet
(some routes hold logic, and `process.env` is read in several files). Follow the standard in new code.

## Layout

- `src/app/` routes and pages.
- `src/features/<name>/` auth, files, marketing, orders, posts, setup, workflows. Outside code imports
  from `@/features/<name>` only; files inside a feature import each other by relative path.
  A client component must not import a feature entry, because the entry also exports server code.
- `src/shared/` site-wide data and components used by several pages.
- `src/lib/` small technical helpers with no knowledge of features.
- `src/collections/`, `src/globals/`, `src/fields/`, `src/migrations/` Payload schema.
- Payload refers to admin components by file path (`components` options), not through a feature entry.
  After moving one, run `pnpm generate:importmap`.
- Tests may import a feature's internal files.
