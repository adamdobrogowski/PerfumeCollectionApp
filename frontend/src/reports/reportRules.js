export const REPORT_DETAILS_MAX_LENGTH = 300

export const REPORT_REASON_OPTIONS = [
  { value: 'spam', label: 'Spam lub reklama' },
  { value: 'offensive', label: 'Treść obraźliwa lub agresywna' },
  { value: 'privacy', label: 'Naruszenie prywatności' },
  { value: 'misleading', label: 'Wprowadzanie w błąd' },
  { value: 'other', label: 'Inny powód' },
]

export function getDetailsLength(value) {
  return Array.from(value.trim()).length
}

export const REPORT_REASON_LABELS = Object.fromEntries(
  REPORT_REASON_OPTIONS.map((option) => [option.value, option.label]),
)

export const REPORT_TARGET_LABELS = {
  review: 'Recenzja',
  post: 'Post',
  comment: 'Komentarz',
}