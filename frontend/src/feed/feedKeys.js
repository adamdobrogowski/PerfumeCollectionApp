export const feedKeys = {
  all: ['feed'],
  lists: () => ['feed', 'list'],
  list: ({ scope = 'global', kind = null, limit = 20 } = {}) => ['feed', 'list', { scope, kind, limit }],
  details: () => ['feed', 'post'],
  detail: (postId) => ['feed', 'post', postId],
  edits: (postId) => ['feed', 'post', postId, 'edits'],
  comments: (postId) => ['feed', 'post', postId, 'comments'],
}