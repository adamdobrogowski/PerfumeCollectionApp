import { apiFetch } from './client.js'

export function fetchShelfStats() {
  return apiFetch('/shelf/stats')
}