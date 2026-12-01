import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...v: ClassValue[]) => twMerge(clsx(v))
const rm = matchMedia('(prefers-reduced-motion: reduce)')
export const reducedMotion = () => rm.matches
