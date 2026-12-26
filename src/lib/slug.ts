/** URL slug from a Vietnamese title: "Đổi mới 1% mỗi ngày" -> "doi-moi-1-moi-ngay". */
export const slugify = (input: string) =>
  input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
