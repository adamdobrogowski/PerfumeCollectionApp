export const profileKeys = {
  shelf: (userId) => ['profiles', 'detail', userId, 'shelf'],
  all: ['profiles'],
  me: () => ['profiles', 'me'],
  search: (q, limit = 10) => ['profiles', 'search', { q, limit }],
  details: () => ['profiles', 'detail'],
  detail: (userId) => ['profiles', 'detail', userId],
  postsLists: () => ['profiles', 'posts'],
  posts: (userId, { kind = null, limit = 20 } = {}) => ['profiles', 'posts', userId, { kind, limit }],
  followRequests: () => ['profiles', 'me', 'follow-requests'],
  followers: (userId) => ['profiles', 'detail', userId, 'followers'],
  following: (userId) => ['profiles', 'detail', userId, 'following'],
}