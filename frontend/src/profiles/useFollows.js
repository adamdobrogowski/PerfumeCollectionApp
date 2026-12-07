import { notifications } from '@mantine/notifications'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  acceptFollowRequest,
  fetchFollowers,
  fetchFollowing,
  fetchFollowRequests,
  followUser,
  rejectFollowRequest,
  removeFollower,
  unfollowUser,
} from '../api/profiles.js'
import { feedKeys } from '../feed/feedKeys.js'
import { profileKeys } from './profileKeys.js'

function invalidateFollowState(queryClient) {
  queryClient.invalidateQueries({ queryKey: profileKeys.all })
  queryClient.invalidateQueries({ queryKey: feedKeys.lists() })
}

export function useFollowRequests({ enabled = true } = {}) {
  return useQuery({
    queryKey: profileKeys.followRequests(),
    queryFn: fetchFollowRequests,
    enabled,
  })
}

export function useFollowers(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: profileKeys.followers(userId),
    queryFn: () => fetchFollowers(userId),
    enabled: Boolean(userId) && enabled,
  })
}

export function useFollowing(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: profileKeys.following(userId),
    queryFn: () => fetchFollowing(userId),
    enabled: Boolean(userId) && enabled,
  })
}

export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId) => followUser(userId),
    onSuccess: () => invalidateFollowState(queryClient),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się zaobserwować użytkownika', message: error.message }),
  })
}

export function useUnfollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId) => unfollowUser(userId),
    onSuccess: () => invalidateFollowState(queryClient),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się przestać obserwować', message: error.message }),
  })
}

export function useAcceptFollowRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (followerId) => acceptFollowRequest(followerId),
    onSuccess: () => invalidateFollowState(queryClient),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się zaakceptować prośby', message: error.message }),
  })
}

export function useRejectFollowRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (followerId) => rejectFollowRequest(followerId),
    onSuccess: () => invalidateFollowState(queryClient),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się odrzucić prośby', message: error.message }),
  })
}

export function useRemoveFollower() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (followerId) => removeFollower(followerId),
    onSuccess: () => invalidateFollowState(queryClient),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się usunąć obserwującego', message: error.message }),
  })
}