import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteReview } from '../api/reviews.js'
import { reviewsKey } from './useReviews.js'

export function useDeleteReview(perfumeId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => deleteReview(perfumeId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reviewsKey(perfumeId) }),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się usunąć recenzji', message: error.message }),
  })
}