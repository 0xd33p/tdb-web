# Deploying to a VPS with Coolify

```text
push to main → GitHub Actions (test, build) → ghcr.io/0xd33p/tdb-web → Coolify pulls
```

Recommended VPS: 2 vCPU, 4 GB RAM, Ubuntu. Nothing is built on the VPS.

## 0. Install Coolify

Reboot first if the upgrade asked for it (`/var/run/reboot-required`), then:

```bash
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash
```

Open `http://<server-ip>:8000` **immediately** and create the Coolify admin account.

In your VPS provider's firewall allow 22, 80, 443, and temporarily 8000, 6001, 6002.
Once the dashboard works through its own domain, close 8000, 6001 and 6002.

Back up `/data/coolify/source/.env` outside the server (a password manager).

With Tailscale on the VPS and on your computer, use `http://<tailscale-ip>:8000` instead and close
8000, 6001 and 6002 in the provider's firewall right away. Keep 80 and 443 public.

## 1. Image on GHCR

1. Push to `main` and wait for the **Actions** run to pass.
2. GitHub → **Packages** → `tdb-web`. New packages are usually private:
   - make it **public** (the image holds no secrets and the source is public); or
   - keep it private and `docker login ghcr.io` on the VPS with a `read:packages` token.

## 2. PostgreSQL

Coolify → **New → Database → PostgreSQL 17**. Do not expose it to the internet.
Copy the **Internal URL**.

## 3. Application

Coolify → **New → Docker Image** → `ghcr.io/0xd33p/tdb-web:latest`, same project as the database.

| Setting | Value |
|---|---|
| Ports Exposes | `3000` |
| Domain | `https://thedeepbuild.com` |
| Persistent Storage | volume mounted at `/app/media` |
| Health check | `/health`, port `3000` |

Environment variables:

```bash
APP_ENV=production
SERVER_URL=https://thedeepbuild.com
DATABASE_URL=<internal URL from step 2>
PAYLOAD_SECRET=<openssl rand -hex 32>
SETUP_TOKEN=<openssl rand -hex 32>
```

Do not set `SMTP_HOST`. Keep `PAYLOAD_SECRET` in a password manager.

## 4. DNS (Cloudflare)

1. `A` record for `@` pointing to the VPS IP, **DNS only** for now.
2. Deploy and wait for the HTTPS certificate.
3. Switch to **Proxied** and set SSL/TLS to **Full (strict)**.

`SERVER_URL` must match the address you use for `/admin` (mind `www`), or sign-in fails.

## 5. Run the Setup Wizard

Open `https://thedeepbuild.com/setup` **right after the first deploy** and enter `SETUP_TOKEN`.

## 6. Automatic deploys

Coolify: **Keys & Tokens → API Tokens**, create a token with **Deploy** permission; copy the
**Deploy Webhook** from the application's Webhooks section. In GitHub → Settings →
Secrets and variables → Actions add:

| Secret | Value |
|---|---|
| `COOLIFY_WEBHOOK` | Deploy webhook URL (must be HTTPS) |
| `COOLIFY_TOKEN` | API token |

## 7. Backups

1. Cloudflare: create an R2 bucket **for backups only** and a key limited to it.
2. Coolify → **S3 Storages**: add R2 and validate.
3. Database → **Backups**: schedule `30 3 * * *`, upload to S3, keep 14.
4. **Test a restore** into a throwaway database and check that `admins` has rows.

Database backups do **not** include `/app/media`. Back up that volume separately.

## Rolling back

Change the image tag from `latest` to an earlier commit SHA and redeploy. Migrations do not
roll back automatically: if the newer version changed the schema, restore the database backup.
