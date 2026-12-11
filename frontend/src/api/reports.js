import { apiFetch } from './client.js'

export function createReport({ targetType, targetId, reason, details }) {
  return apiFetch('/reports', { method: 'POST', body: { targetType, targetId, reason, details } })
}