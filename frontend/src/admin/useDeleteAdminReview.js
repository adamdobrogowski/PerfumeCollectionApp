import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteAdminReview } from '../api/admin.js'
import { ADMIN_REVIEWS_KEY } from './useAdminReviews.js'

export function useDeleteAdminReview() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reviewId) => deleteAdminReview(reviewId),
    onSuccess: () =>
      notifications.show({
        color: 'green',
        title: 'Recenzja usunięta',
        message: 'Recenzja została usunięta bezpowrotnie.',
      }),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się usunąć recenzji', message: error.message }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_REVIEWS_KEY }),
        queryClient.invalidateQueries({ queryKey: ['reviews'] }),
      ]),
  })
}