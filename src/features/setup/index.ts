// Public entry of the setup feature. Code outside this folder imports from here.
export { systemChecks } from './checks'
export type { Check } from './checks'
export { readInput, validate } from './input'
export { install } from './install'
export type { Avatar } from './install'
export { isInstalled } from './installed'
export { tokenError } from './token'
