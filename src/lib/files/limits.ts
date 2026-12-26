/** Cloudflare's proxy rejects request bodies over 100 MB on the free plan. */
export const MAX_UPLOAD_BYTES = 95 * 1024 * 1024
