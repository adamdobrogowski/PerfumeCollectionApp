export const REVIEWS_PAGE_SIZE = 10

export const DEFAULT_REVIEW_SORT = 'newest'

export const REVIEW_SORT_OPTIONS = [
  { value: 'newest', label: 'Najnowsze' },
  { value: 'oldest', label: 'Najstarsze' },
]

export function formatReviewCount(count) {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  let word = 'recenzji'
  if (count === 1) {
    word = 'recenzja'
  } else if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    word = 'recenzje'
  }
  return `${count} ${word}`
}

export const REVIEW_MAX_LENGTH = 2000

export const RATING_OPTIONS = [1, 2, 3, 4, 5].map((rating) => ({ value: String(rating), label: String(rating) }))

export function getReviewLength(text) {
  return Array.from(text.trim()).length
}

export function getReviewProblem(text) {
  if (text.trim() === '') {
    return 'Treść recenzji nie może być pusta.'
  }
  if (getReviewLength(text) > REVIEW_MAX_LENGTH) {
    return `Recenzja może mieć najwyżej ${REVIEW_MAX_LENGTH} znaków.`
  }
  return null
}

export function reviewToForm(review) {
  return {
    isEdit: review !== null,
    fromNote: false,
    initialValues: {
      rating: review?.rating ?? null,
      longevity: review?.longevity ?? null,
      projection: review?.projection ?? null,
      body: review?.body ?? '',
    },
  }
}

export function noteToReviewForm(note, myReview) {
  return {
    isEdit: myReview !== null,
    fromNote: true,
    initialValues: {
      rating: myReview?.rating ?? null,
      longevity: note.longevity,
      projection: note.projection,
      body: note.body,
    },
  }
}