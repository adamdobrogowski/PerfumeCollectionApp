import { apiFetch, buildQuery } from './client.js'

export function fetchAdminUsers({ q, status, limit, offset }) {
  return apiFetch(`/admin/users${buildQuery({ q, status, limit, offset })}`)
}

export function blockUser(userId) {
  return apiFetch(`/admin/users/${userId}/block`, { method: 'PUT' })
}

export function unblockUser(userId) {
  return apiFetch(`/admin/users/${userId}/block`, { method: 'DELETE' })
}

export function fetchAdminReviews({ q, limit, offset }) {
  return apiFetch(`/admin/reviews${buildQuery({ q, limit, offset })}`)
}

export function deleteAdminReview(reviewId) {
  return apiFetch(`/admin/reviews/${reviewId}`, { method: 'DELETE' })
}

export function fetchAdminReports({ limit, offset }) {
  return apiFetch(`/admin/reports${buildQuery({ limit, offset })}`)
}

export function dismissAdminReport(reportId) {
  return apiFetch(`/admin/reports/${reportId}/dismiss`, { method: 'POST' })
}