# Deploy lên VPS bằng Coolify

```text
push main → GitHub Actions (test, build) → ghcr.io/0xd33p/tdb-web → Coolify kéo về
```

VPS đề xuất: 2 vCPU, 4 GB RAM, đã cài Coolify. VPS không build gì cả.

## 1. Image trên GHCR

1. Push lên `main`, đợi tab **Actions** xanh.
2. Mở GitHub → **Packages** → `tdb-web`. Package mới thường ở chế độ private:
   - Chuyển sang **public** (image không chứa khoá, mã nguồn vốn đã công khai); hoặc
   - giữ private và `docker login ghcr.io` trên VPS bằng token chỉ có `read:packages`.

## 2. PostgreSQL

Coolify → **New → Database → PostgreSQL 17**. Không mở cổng ra internet.
Sao chép **Internal URL**.

## 3. Ứng dụng

Coolify → **New → Docker Image** → `ghcr.io/0xd33p/tdb-web:latest`, cùng project với CSDL.

| Mục | Giá trị |
|---|---|
| Ports Exposes | `3000` |
| Domain | `https://thedeepbuild.com` |
| Persistent Storage | volume mount vào `/app/media` |
| Health check | `/health`, cổng `3000` |

Environment variables:

```bash
APP_ENV=production
SERVER_URL=https://thedeepbuild.com
DATABASE_URL=<Internal URL ở bước 2>
PAYLOAD_SECRET=<openssl rand -hex 32>
SETUP_TOKEN=<openssl rand -hex 32>
```

Không đặt `SMTP_HOST`. Lưu `PAYLOAD_SECRET` vào trình quản lý mật khẩu.

## 4. DNS (Cloudflare)

1. Bản ghi `A` cho `@` trỏ về IP VPS, tạm **DNS only**.
2. Deploy, đợi HTTPS có chứng chỉ.
3. Bật **Proxied**, đặt SSL/TLS là **Full (strict)**.

`SERVER_URL` phải đúng địa chỉ bạn mở `/admin` (không lẫn `www`), nếu không đăng nhập sẽ lỗi.

## 5. Chạy Setup Wizard

Mở `https://thedeepbuild.com/setup` **ngay sau lần deploy đầu**, nhập `SETUP_TOKEN`.

## 6. Tự động deploy

Coolify: **Keys & Tokens → API Tokens**, tạo token quyền **Deploy**; lấy **Deploy Webhook**
trong mục Webhooks của ứng dụng. GitHub → Settings → Secrets and variables → Actions:

| Secret | Giá trị |
|---|---|
| `COOLIFY_WEBHOOK` | URL deploy webhook (phải là HTTPS) |
| `COOLIFY_TOKEN` | API token |

## 7. Backup

1. Cloudflare: tạo bucket R2 **riêng cho backup** và access key chỉ cho bucket đó.
2. Coolify → **S3 Storages**: thêm R2, bấm kiểm tra.
3. Database → **Backups**: lịch `30 3 * * *`, lưu lên S3, giữ 14 bản.
4. **Thử khôi phục** vào một CSDL tạm (Import backup), kiểm tra bảng `admins` có dữ liệu.

Backup CSDL **không** gồm ảnh trong `/app/media`. Sao lưu riêng volume đó, hoặc giữ ảnh gốc.

## Quay lại bản cũ

Đổi tag image trong Coolify từ `latest` sang mã commit cũ rồi Redeploy.
Migration không tự lùi: nếu bản mới đã đổi schema, khôi phục CSDL từ backup.
