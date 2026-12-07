import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { fetchFeed, fetchPost, fetchPostEdits } from '../api/posts.js'
import { fetchAuthorPosts } from '../api/profiles.js'
import { profileKeys } from '../profiles/profileKeys.js'
import { feedKeys } from './feedKeys.js'

export function useFeed({ scope = 'global', kind = null, limit = 20 } = {}) {
  return useInfiniteQuery({
    queryKey: feedKeys.list({ scope, kind, limit }),
    initialPageParam: null,
    queryFn: ({ pageParam }) => fetchFeed({ scope, kind, cursor: pageParam, limit }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  })
}

export function useAuthorPosts(userId, { kind = null, limit = 20, enabled = true } = {}) {
  return useInfiniteQuery({
    queryKey: profileKeys.posts(userId, { kind, limit }),
    initialPageParam: null,
    queryFn: ({ pageParam }) => fetchAuthorPosts(userId, { kind, cursor: pageParam, limit }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(userId) && enabled,
  })
}

export function usePost(postId, { enabled = true } = {}) {
  return useQuery({
    queryKey: feedKeys.detail(postId),
    queryFn: () => fetchPost(postId),
    enabled: Boolean(postId) && enabled,
  })
}

export function usePostEdits(postId, { enabled = false } = {}) {
  return useQuery({
    queryKey: feedKeys.edits(postId),
    queryFn: () => fetchPostEdits(postId),
    enabled: Boolean(postId) && enabled,
  })
}