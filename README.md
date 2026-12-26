# tdb-web

Source code of thedeepbuild.com: Next.js, Payload CMS 3, PostgreSQL, Tailwind CSS.

Deployment: see [docs/DEPLOY.md](docs/DEPLOY.md). Conventions: see [CLAUDE.md](CLAUDE.md).

> [!IMPORTANT]
> This repository is public. Never commit `.env`, API keys or paid workflow files.

## Local development

Requires Node ≥ 22.23.5, pnpm 10 and Docker.

```bash
cp .env.example .env
```

Fill in `PAYLOAD_SECRET` and `SETUP_TOKEN` (generate each with `openssl rand -hex 32`), then:

```bash
docker compose up -d
```

```bash
pnpm install
```

```bash
pnpm migrate
```

```bash
pnpm dev
```

| URL | What |
|---|---|
| http://localhost:3000 | Site |
| http://localhost:3000/admin | Admin panel |
| http://localhost:8025 | Fake inbox (Mailpit) |

## First-run setup

On an empty database every page redirects to `/setup`. Enter `SETUP_TOKEN` and follow the steps.
Afterwards `/setup` returns 404. The first admin can only be created there.

- Production runs migrations on start.
- API keys are encrypted with `PAYLOAD_SECRET`. **If it is lost or changed, re-enter every key.**
- With `SMTP_HOST` set, email always goes to that SMTP server; leave it empty in production to send
  through Resend. The wizard's test email button always sends a real email through Resend.

## Changing the data model

The schema changes only through migrations. After editing a collection:

```bash
pnpm migrate:create change_name
```

```bash
pnpm migrate && pnpm generate:types
```

## Checks

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

`pnpm test` **wipes** the database at `TEST_DATABASE_URL` (its name must end with `_test`).
Create it once:

```bash
docker compose exec postgres createdb -U tdb tdb_test
```
