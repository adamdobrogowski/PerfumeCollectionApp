import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveShelfEntry } from '../api/shelf.js'
import { shelfListKey } from './useShelf.js'
import { shelfEntryKey } from './useShelfEntry.js'
import { discoverKey } from '../discover/useDiscover.js'
import { shelfStatsKey } from '../stats/useShelfStats.js'
import { matchesKey } from '../matching/useMatchSearch.js'

export function useSaveShelfEntry(perfumeId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (state) => saveShelfEntry(perfumeId, state),
    onSuccess: (data) => {
      queryClient.setQueryData(shelfEntryKey(perfumeId), data)
      queryClient.invalidateQueries({ queryKey: shelfListKey })
      queryClient.invalidateQueries({ queryKey: shelfStatsKey })
      queryClient.invalidateQueries({ queryKey: discoverKey })
      queryClient.invalidateQueries({ queryKey: matchesKey })
    },
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się zapisać zmiany', message: error.message }),
  })
}