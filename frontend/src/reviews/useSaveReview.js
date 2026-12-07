import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveReview } from '../api/reviews.js'
import { reviewsKey } from './useReviews.js'

export function useSaveReview(perfumeId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (review) => saveReview(perfumeId, review),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reviewsKey(perfumeId) }),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się zapisać recenzji', message: error.message }),
  })
}