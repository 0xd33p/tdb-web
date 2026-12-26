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

Current state: rule 1 is met. The layout is still by layer (`lib/`, `components/`, `collections/`)
and `process.env` is read in several files, so rules 2, 3 and 5 are not met yet. Follow the standard
in new code where it fits, and move existing code only in a change made for that purpose.
