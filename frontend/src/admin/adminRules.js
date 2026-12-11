export const ADMIN_USERS_PAGE_SIZE = 20

export const USER_SEARCH_MAX_LENGTH = 50

export const DEFAULT_USER_STATUS = 'all'

export const USER_STATUS_OPTIONS = [
  { value: 'all', label: 'Wszyscy' },
  { value: 'active', label: 'Aktywni' },
  { value: 'blocked', label: 'Zablokowani' },
]

export function formatAccountCount(count) {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  let word = 'kont'
  if (count === 1) {
    word = 'konto'
  } else if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    word = 'konta'
  }
  return `${count} ${word}`
}

export const ADMIN_REVIEWS_PAGE_SIZE = 20

export const ADMIN_REPORTS_PAGE_SIZE = 20

export function formatOpenReportCount(count) {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  if (count === 1) {
    return '1 otwarte zgłoszenie'
  }
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    return `${count} otwarte zgłoszenia`
  }
  return `${count} otwartych zgłoszeń`
}