# tdb-web

Mã nguồn thedeepbuild.com: Next.js + Payload CMS 3 + PostgreSQL + Tailwind CSS.

> [!WARNING]
> **Chưa deploy công khai** trước khi có Setup Wizard (DIN-24): trên CSDL trống,
> ai mở `/admin` đầu tiên sẽ tạo được tài khoản quản trị.

> [!IMPORTANT]
> Repo này công khai. Không commit `.env`, khoá API hay file workflow bán.

## Chạy trên máy dev

Cần Node ≥ 22.23.5, pnpm 10, Docker.

```bash
cp .env.example .env
```

Điền `PAYLOAD_SECRET` (tạo bằng `openssl rand -hex 32`), rồi:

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

| Địa chỉ | Là gì |
|---|---|
| http://localhost:3000 | Trang web |
| http://localhost:3000/admin | Quản trị |
| http://localhost:8025 | Hộp thư giả (Mailpit) |

## Đổi cấu trúc dữ liệu

Schema chỉ đổi qua migration. Sau khi sửa collection:

```bash
pnpm migrate:create ten_thay_doi
```

```bash
pnpm migrate && pnpm generate:types
```

## Kiểm tra

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

`pnpm test` cần CSDL đang chạy và đã migrate.
