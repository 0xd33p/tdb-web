export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long', timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date(iso),
  )
