import { apiFetch, buildQuery } from './client.js'

export function fetchFeed({ scope = 'global', kind = null, cursor = null, limit = 20 } = {}) {
  return apiFetch(`/posts${buildQuery({ scope, kind, cursor, limit })}`)
}

export function fetchPost(postId) {
  return apiFetch(`/posts/${postId}`)
}

export function createPost({ kind, body, perfumeIds = [], images = [] }) {
  if (images.length === 0) {
    return apiFetch('/posts', { method: 'POST', body: { kind, body, perfumeIds } })
  }

  const formData = new FormData()
  formData.append('kind', kind)
  formData.append('body', body)
  formData.append('perfumeIds', JSON.stringify(perfumeIds))
  for (const file of images) {
    formData.append('images', file)
  }
  return apiFetch('/posts', { method: 'POST', body: formData })
}

export function editPost(postId, body) {
  return apiFetch(`/posts/${postId}`, { method: 'PATCH', body: { body } })
}

export function fetchPostEdits(postId) {
  return apiFetch(`/posts/${postId}/edits`)
}

export function deletePost(postId) {
  return apiFetch(`/posts/${postId}`, { method: 'DELETE' })
}

export function fetchPostComments(postId, { cursor = null, limit = 20 } = {}) {
  return apiFetch(`/posts/${postId}/comments${buildQuery({ cursor, limit })}`)
}

export function createPostComment(postId, body) {
  return apiFetch(`/posts/${postId}/comments`, { method: 'POST', body: { body } })
}

export function editPostComment(postId, commentId, body) {
  return apiFetch(`/posts/${postId}/comments/${commentId}`, { method: 'PATCH', body: { body } })
}

export function deletePostComment(postId, commentId) {
  return apiFetch(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' })
}

export function votePost(postId, value) {
  return apiFetch(`/posts/${postId}/vote`, { method: 'PUT', body: { value } })
}

export function removePostVote(postId) {
  return apiFetch(`/posts/${postId}/vote`, { method: 'DELETE' })
}