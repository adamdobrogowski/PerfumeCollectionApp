export const POST_BODY_MAX_LENGTH = 3000
export const COMMENT_BODY_MAX_LENGTH = 1000
export const MAX_PERFUMES_PER_POST = 5
export const MAX_IMAGES_PER_POST = 4
export const MAX_IMAGE_SIZE_MB = 5
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const POST_KIND_LABELS = {
  sotd: 'SOTD',
  legitcheck: 'Legit Check',
  free: 'Wpis',
  review: 'Recenzja',
}

export const POST_KIND_COLORS = {
  sotd: 'bronze',
  legitcheck: 'orange',
  free: 'gray',
  review: 'teal',
}

export const SCOPE_OPTIONS = [
  { value: 'global', label: 'Globalna' },
  { value: 'following', label: 'Obserwowane' },
]

export const CREATABLE_KIND_OPTIONS = [
  { value: 'sotd', label: 'Zapach dnia (SOTD)' },
  { value: 'legitcheck', label: 'Legit Check' },
  { value: 'free', label: 'Wpis swobodny' },
]

export const FILTER_KIND_OPTIONS = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'sotd', label: 'SOTD' },
  { value: 'legitcheck', label: 'Legit Check' },
  { value: 'free', label: 'Swobodne' },
  { value: 'review', label: 'Recenzje' },
]

export function formatDateTime(value) {
  return new Date(value).toLocaleString('pl-PL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}