import { apiFetch } from './client.js'

export function searchMatches(perfumeId, request) {
  return apiFetch(`/perfumes/${perfumeId}/matches/search`, { method: 'POST', body: request })
}

export function fetchComparison(perfumeId, otherId) {
  return apiFetch(`/perfumes/${perfumeId}/compare/${otherId}`)
}