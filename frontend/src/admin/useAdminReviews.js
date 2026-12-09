import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { fetchAdminReviews } from '../api/admin.js'
import { ApiError } from '../api/client.js'
import { ADMIN_REVIEWS_PAGE_SIZE } from './adminRules.js'

export const ADMIN_REVIEWS_KEY = ['admin', 'reviews']

export function useAdminReviews({ phrase }) {
  return useInfiniteQuery({
    queryKey: [...ADMIN_REVIEWS_KEY, { phrase }],
    queryFn: ({ pageParam }) => fetchAdminReviews({ q: phrase, limit: ADMIN_REVIEWS_PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0)
      return loaded < lastPage.total ? loaded : undefined
    },
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    retry: (failureCount, error) => {
      const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
      return !isClientError && failureCount < 3
    },
  })
}