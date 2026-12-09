import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { blockUser, unblockUser } from '../api/admin.js'
import { ADMIN_USERS_KEY } from './useAdminUsers.js'

export function useSetUserBlocked() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, block }) => (block ? blockUser(userId) : unblockUser(userId)),
    onSuccess: (_data, { block }) => {
      notifications.show({
        color: 'green',
        title: block ? 'Konto zablokowane' : 'Konto odblokowane',
        message: block ? 'Użytkownik nie zaloguje się, a jego sesja została zakończona.' : 'Użytkownik może znów się zalogować.',
      })
      return queryClient.invalidateQueries({ queryKey: ADMIN_USERS_KEY })
    },
    onError: (error, { block }) =>
      notifications.show({
        color: 'red',
        title: block ? 'Nie udało się zablokować konta' : 'Nie udało się odblokować konta',
        message: error.message,
      }),
  })
}