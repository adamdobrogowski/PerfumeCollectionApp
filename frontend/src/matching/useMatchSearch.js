import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { ApiError } from '../api/client.js'
import { searchMatches } from '../api/smartMatching.js'

export const matchesKey = ['matches']

export function useMatchSearch(perfumeId, request) {
  return useInfiniteQuery({
    queryKey: [...matchesKey, perfumeId, request],
    queryFn: ({ pageParam }) => searchMatches(perfumeId, { ...request, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.reduce((sum, page) => sum + page.results.length, 0) : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
      return !isClientError && failureCount < 1
    },
  })
}