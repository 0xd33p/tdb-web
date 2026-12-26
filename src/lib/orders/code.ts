import { randomInt } from 'crypto'

/** Short and free of separators, because banks rewrite the transfer description. */
export const newOrderCode = () => `TDB${String(randomInt(0, 100_000_000)).padStart(8, '0')}`

export const findOrderCode = (text: string) =>
  /TDB\d{8}(?!\d)/i.exec(text)?.[0].toUpperCase() ?? null
