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
