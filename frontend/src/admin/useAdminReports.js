import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchAdminReports } from '../api/admin.js'
import { ApiError } from '../api/client.js'
import { ADMIN_REPORTS_PAGE_SIZE } from './adminRules.js'

export const ADMIN_REPORTS_KEY = ['admin', 'reports']

export function useAdminReports() {
  return useInfiniteQuery({
    queryKey: ADMIN_REPORTS_KEY,
    queryFn: ({ pageParam }) => fetchAdminReports({ limit: ADMIN_REPORTS_PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0)
      return loaded < lastPage.total ? loaded : undefined
    },
    staleTime: 30 * 1000,
    retry: (failureCount, error) => {
      const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
      return !isClientError && failureCount < 3
    },
  })
}