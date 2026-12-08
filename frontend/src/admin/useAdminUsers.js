import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { fetchAdminUsers } from '../api/admin.js'
import { ApiError } from '../api/client.js'
import { ADMIN_USERS_PAGE_SIZE } from './adminRules.js'

export const ADMIN_USERS_KEY = ['admin', 'users']

export function useAdminUsers({ phrase, status }) {
  return useInfiniteQuery({
    queryKey: [...ADMIN_USERS_KEY, { phrase, status }],
    queryFn: ({ pageParam }) =>
      fetchAdminUsers({ q: phrase, status, limit: ADMIN_USERS_PAGE_SIZE, offset: pageParam }),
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