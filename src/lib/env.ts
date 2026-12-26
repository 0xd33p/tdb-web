/** Đọc biến môi trường bắt buộc; thiếu thì dừng ngay với thông báo rõ ràng. */
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Thiếu biến môi trường ${name} (xem .env.example)`)
  return value
}
