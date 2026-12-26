# tdb-web

Mã nguồn thedeepbuild.com: Next.js + Payload CMS 3 + PostgreSQL + Tailwind CSS.

Deploy: xem [docs/DEPLOY.md](docs/DEPLOY.md).

> [!IMPORTANT]
> Repo này công khai. Không commit `.env`, khoá API hay file workflow bán.

## Chạy trên máy dev

Cần Node ≥ 22.23.5, pnpm 10, Docker.

```bash
cp .env.example .env
```

Điền `PAYLOAD_SECRET` và `SETUP_TOKEN` (mỗi giá trị tạo bằng `openssl rand -hex 32`), rồi:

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

## Cài đặt lần đầu

Trên CSDL trống, mọi trang chuyển tới `/setup`. Nhập `SETUP_TOKEN`, làm theo các bước.
Xong thì `/setup` trả 404. Admin đầu tiên chỉ tạo được qua đây.

- Production tự chạy migration khi khởi động.
- Khoá API được mã hoá bằng `PAYLOAD_SECRET`. **Mất hoặc đổi `PAYLOAD_SECRET` thì phải nhập lại khoá.**
- Có `SMTP_HOST` thì email luôn vào SMTP đó; production để trống để gửi qua Resend.
  Riêng nút "Gửi email thử" trong Wizard luôn gửi thật qua Resend.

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

`pnpm test` **xoá sạch** CSDL ở `TEST_DATABASE_URL` (tên phải kết thúc bằng `_test`). Tạo một lần:

```bash
docker compose exec postgres createdb -U tdb tdb_test
```
