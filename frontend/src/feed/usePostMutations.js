import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost, deletePost, editPost, removePostVote, votePost } from '../api/posts.js'
import { profileKeys } from '../profiles/profileKeys.js'
import { feedKeys } from './feedKeys.js'
import { removePostFromCache, updatePostInCache } from './postCache.js'

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload) => createPost(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedKeys.lists() })
      queryClient.invalidateQueries({ queryKey: profileKeys.postsLists() })
      queryClient.invalidateQueries({ queryKey: profileKeys.me() })
      queryClient.invalidateQueries({ queryKey: profileKeys.details() })
    },
    onError: (error) => {
      if (!error.fields) {
        notifications.show({ color: 'red', title: 'Nie udało się dodać posta', message: error.message })
      }
    },
  })
}

export function useEditPost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, body }) => editPost(postId, body),
    onSuccess: (updatedPost) => {
      updatePostInCache(queryClient, updatedPost.id, () => updatedPost)
      queryClient.invalidateQueries({ queryKey: feedKeys.edits(updatedPost.id) })
    },
    onError: (error) => {
      if (!error.fields) {
        notifications.show({ color: 'red', title: 'Nie udało się zapisać zmian', message: error.message })
      }
    },
  })
}

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId) => deletePost(postId),
    onSuccess: (_data, postId) => {
      removePostFromCache(queryClient, postId)
      queryClient.invalidateQueries({ queryKey: profileKeys.me() })
      queryClient.invalidateQueries({ queryKey: profileKeys.details() })
    },
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się usunąć posta', message: error.message }),
  })
}

export function useVotePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, value }) => (value === null ? removePostVote(postId) : votePost(postId, value)),
    onSuccess: (result, { postId }) => {
      updatePostInCache(queryClient, postId, (post) => ({
        ...post,
        score: result.score,
        myVote: result.myVote,
      }))
    },
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się zapisać głosu', message: error.message }),
  })
}