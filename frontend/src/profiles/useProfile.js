import { notifications } from '@mantine/notifications'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchMyProfile, fetchProfile, searchProfiles, updateMyProfile, fetchUserShelf } from '../api/profiles.js'
import { CURRENT_USER_KEY } from '../auth/useCurrentUser.js'
import { feedKeys } from '../feed/feedKeys.js'
import { profileKeys } from './profileKeys.js'

export function useMyProfile() {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: fetchMyProfile,
  })
}

export function useProfile(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: profileKeys.detail(userId),
    queryFn: () => fetchProfile(userId),
    enabled: Boolean(userId) && enabled,
  })
}

export function useProfileSearch(q, { limit = 10, enabled = true } = {}) {
  const trimmed = q.trim()
  return useQuery({
    queryKey: profileKeys.search(trimmed, limit),
    queryFn: () => searchProfiles({ q: trimmed, limit }),
    enabled,
  })
}

export function useUserShelf(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: profileKeys.shelf(userId),
    queryFn: () => fetchUserShelf(userId),
    enabled: Boolean(userId) && enabled,
  })
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (patch) => updateMyProfile(patch),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(profileKeys.me(), updatedProfile)
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_KEY })
      queryClient.invalidateQueries({ queryKey: profileKeys.details() })
      queryClient.invalidateQueries({ queryKey: profileKeys.followRequests() })
      queryClient.invalidateQueries({ queryKey: feedKeys.all })
    },
    onError: (error) => {
      if (!error.fields) {
        notifications.show({ color: 'red', title: 'Nie udało się zapisać profilu', message: error.message })
      }
    },
  })
}