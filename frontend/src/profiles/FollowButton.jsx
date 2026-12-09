import { Button } from '@mantine/core'
import { useFollowUser, useUnfollowUser } from './useFollows.js'

function FollowButton({ userId, followStatus, isPrivate = false, size = 'xs' }) {
  const followMutation = useFollowUser()
  const unfollowMutation = useUnfollowUser()
  const busy = followMutation.isPending || unfollowMutation.isPending

  if (followStatus === 'accepted') {
    return (
      <Button
        size={size}
        variant="default"
        loading={busy}
        onClick={() => unfollowMutation.mutate(userId)}
      >
        Obserwujesz
      </Button>
    )
  }

  if (followStatus === 'pending') {
    return (
      <Button
        size={size}
        variant="light"
        color="gray"
        loading={busy}
        onClick={() => unfollowMutation.mutate(userId)}
      >
        Prośba wysłana
      </Button>
    )
  }

  return (
    <Button
      size={size}
      variant="filled"
      loading={busy}
      onClick={() => followMutation.mutate(userId)}
    >
      {isPrivate ? 'Poproś o obserwowanie' : 'Obserwuj'}
    </Button>
  )
}

export default FollowButton