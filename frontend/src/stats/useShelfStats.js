import { useQuery } from '@tanstack/react-query'
import { fetchShelfStats } from '../api/shelfStats.js'

export const shelfStatsKey = ['shelf', 'stats']

export function useShelfStats() {
  return useQuery({
    queryKey: shelfStatsKey,
    queryFn: fetchShelfStats,
    staleTime: 5 * 60 * 1000,
  })
}