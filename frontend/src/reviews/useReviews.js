import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { ApiError } from '../api/client.js'
import { fetchReviews } from '../api/reviews.js'
import { REVIEWS_PAGE_SIZE } from './reviewRules.js'

export function reviewsKey(perfumeId) {
  return ['reviews', perfumeId]
}

export function useReviews(perfumeId, sort) {
  return useInfiniteQuery({
    queryKey: [...reviewsKey(perfumeId), sort],
    queryFn: ({ pageParam }) => fetchReviews(perfumeId, { sort, limit: REVIEWS_PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0)
      return loaded < lastPage.total ? loaded : undefined
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    retry: (failureCount, error) => {
      const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
      return !isClientError && failureCount < 3
    },
  })
}