import { apiFetch, buildQuery } from './client.js'

export function fetchReviews(perfumeId, { sort, limit, offset }) {
  return apiFetch(`/perfumes/${perfumeId}/reviews${buildQuery({ sort, limit, offset })}`)
}

export function saveReview(perfumeId, review) {
  return apiFetch(`/perfumes/${perfumeId}/reviews/me`, { method: 'PUT', body: review })
}

export function deleteReview(perfumeId) {
  return apiFetch(`/perfumes/${perfumeId}/reviews/me`, { method: 'DELETE' })
}