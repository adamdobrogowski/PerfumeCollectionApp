import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteAdminReview } from '../api/admin.js'
import { deletePost, deletePostComment } from '../api/posts.js'
import { feedKeys } from '../feed/feedKeys.js'
import { profileKeys } from '../profiles/profileKeys.js'
import { ADMIN_REPORTS_KEY } from './useAdminReports.js'
import { ADMIN_REVIEWS_KEY } from './useAdminReviews.js'

function deleteTarget(target) {
  if (target.type === 'review') {
    return deleteAdminReview(target.id)
  }
  if (target.type === 'post') {
    return deletePost(target.id)
  }
  return deletePostComment(target.postId, target.id)
}

export function useDeleteReportedContent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ target }) => deleteTarget(target),
    onSuccess: () =>
      notifications.show({ color: 'green', title: 'Treść usunięta', message: 'Zgłoszenia tej treści zniknęły razem z nią.' }),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się usunąć treści', message: error.message }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_REPORTS_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_REVIEWS_KEY }),
        queryClient.invalidateQueries({ queryKey: ['reviews'] }),
        queryClient.invalidateQueries({ queryKey: feedKeys.all }),
        queryClient.invalidateQueries({ queryKey: profileKeys.postsLists() }),
        queryClient.invalidateQueries({ queryKey: profileKeys.details() }),
      ]),
  })
}