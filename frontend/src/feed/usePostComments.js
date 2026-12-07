import { notifications } from '@mantine/notifications'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createPostComment,
  deletePostComment,
  editPostComment,
  fetchPostComments,
} from '../api/posts.js'
import { feedKeys } from './feedKeys.js'
import { updatePostInCache } from './postCache.js'

export function usePostComments(postId, { limit = 20, enabled = true } = {}) {
  return useInfiniteQuery({
    queryKey: [...feedKeys.comments(postId), { limit }],
    initialPageParam: null,
    queryFn: ({ pageParam }) => fetchPostComments(postId, { cursor: pageParam, limit }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(postId) && enabled,
  })
}

export function useCreateComment(postId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body) => createPostComment(postId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedKeys.comments(postId) })
      updatePostInCache(queryClient, postId, (post) => ({
        ...post,
        commentCount: post.commentCount + 1,
      }))
    },
    onError: (error) => {
      if (!error.fields) {
        notifications.show({ color: 'red', title: 'Nie udało się dodać komentarza', message: error.message })
      }
    },
  })
}

export function useEditComment(postId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commentId, body }) => editPostComment(postId, commentId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedKeys.comments(postId) })
    },
    onError: (error) => {
      if (!error.fields) {
        notifications.show({ color: 'red', title: 'Nie udało się zapisać komentarza', message: error.message })
      }
    },
  })
}

export function useDeleteComment(postId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (commentId) => deletePostComment(postId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedKeys.comments(postId) })
      updatePostInCache(queryClient, postId, (post) => ({
        ...post,
        commentCount: Math.max(0, post.commentCount - 1),
      }))
    },
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się usunąć komentarza', message: error.message }),
  })
}