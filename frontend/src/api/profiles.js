import { apiFetch, buildQuery } from './client.js'

export function fetchMyProfile() {
  return apiFetch('/profiles/me')
}

export function updateMyProfile(patch) {
  return apiFetch('/profiles/me', { method: 'PATCH', body: patch })
}

export function searchProfiles({ q = '', limit = 10 } = {}) {
  return apiFetch(`/profiles${buildQuery({ q, limit })}`)
}

export function fetchProfile(userId) {
  return apiFetch(`/profiles/${userId}`)
}

export function fetchAuthorPosts(userId, { kind = null, cursor = null, limit = 20 } = {}) {
  return apiFetch(`/profiles/${userId}/posts${buildQuery({ kind, cursor, limit })}`)
}

export function followUser(userId) {
  return apiFetch(`/profiles/${userId}/follow`, { method: 'POST' })
}

export function unfollowUser(userId) {
  return apiFetch(`/profiles/${userId}/follow`, { method: 'DELETE' })
}

export function fetchFollowRequests() {
  return apiFetch('/profiles/me/follow-requests')
}

export function acceptFollowRequest(followerId) {
  return apiFetch(`/profiles/me/follow-requests/${followerId}/accept`, { method: 'POST' })
}

export function rejectFollowRequest(followerId) {
  return apiFetch(`/profiles/me/follow-requests/${followerId}`, { method: 'DELETE' })
}

export function removeFollower(followerId) {
  return apiFetch(`/profiles/me/followers/${followerId}`, { method: 'DELETE' })
}

export function fetchFollowers(userId) {
  return apiFetch(`/profiles/${userId}/followers`)
}

export function fetchFollowing(userId) {
  return apiFetch(`/profiles/${userId}/following`)
}

export function fetchUserShelf(userId) {
  return apiFetch(`/profiles/${userId}/shelf`)
}