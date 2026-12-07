import { useQuery } from '@tanstack/react-query'
import { ApiError } from '../../api/client.js'
import { fetchComparison } from '../../api/smartMatching.js'

export function useComparison(perfumeId, otherId) {
  return useQuery({
    queryKey: ['comparison', perfumeId, otherId],
    queryFn: () => fetchComparison(perfumeId, otherId),
    enabled: perfumeId !== null && otherId !== null,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
      return !isClientError && failureCount < 1
    },
  })
}