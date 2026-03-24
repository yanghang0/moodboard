import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export const NOTE_COLORS = ['coral', 'cream', 'pink', 'mint', 'lavender'] as const
export type NoteColor = typeof NOTE_COLORS[number]

export function getRandomColor(): NoteColor {
  return NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)]
}

export function getRandomRotation(): number {
  return (Math.random() - 0.5) * 6 // -3° ~ 3°
}

export const COLOR_MAP: Record<NoteColor, string> = {
  coral: '#FF8A80',
  cream: '#FFE082',
  pink: '#F8BBD9',
  mint: '#A5D6A7',
  lavender: '#CE93D8',
}
