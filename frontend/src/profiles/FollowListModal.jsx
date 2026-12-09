import { Alert, Badge, Button, Center, Group, Loader, Modal, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import FollowButton from './FollowButton.jsx'
import { useFollowers, useFollowing, useRemoveFollower } from './useFollows.js'

function FollowListModal({ userId, mode, isOwnProfile = false, onClose }) {
  const opened = mode === 'followers' || mode === 'following'
  const followersQuery = useFollowers(userId, { enabled: mode === 'followers' })
  const followingQuery = useFollowing(userId, { enabled: mode === 'following' })
  const removeFollowerMutation = useRemoveFollower()

  const activeQuery = mode === 'followers' ? followersQuery : followingQuery
  const title = mode === 'followers' ? 'Obserwujący' : 'Obserwowani'
  const emptyText =
    mode === 'followers'
      ? 'Ten profil nie ma jeszcze żadnych obserwujących.'
      : 'Ten użytkownik nikogo jeszcze nie obserwuje.'

  let content
  if (activeQuery.isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać listy">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{activeQuery.error.message}</Text>
          <Button variant="default" size="xs" onClick={() => activeQuery.refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (activeQuery.isPending) {
    content = (
      <Center py="md">
        <Loader size="sm" />
      </Center>
    )
  } else if (activeQuery.data.items.length === 0) {
    content = (
      <Text size="sm" c="dimmed">
        {emptyText}
      </Text>
    )
  } else {
    content = (
      <Stack gap="xs">
        {activeQuery.data.items.map((person) => {
          const removing =
            removeFollowerMutation.isPending && removeFollowerMutation.variables === person.id

          return (
            <Paper key={person.id} withBorder p="xs" radius="sm">
              <Group justify="space-between" align="center" gap="sm" wrap="nowrap">
                <Group gap={6} wrap="nowrap" style={{ minWidth: 0 }}>
                  <Text
                    component={Link}
                    to={person.isOwnProfile ? '/profile' : `/profiles/${person.id}`}
                    size="sm"
                    fw={600}
                    truncate="end"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                    onClick={onClose}
                  >
                    {person.displayName}
                  </Text>
                  {person.isPrivate && (
                    <Badge size="xs" variant="light" color="gray" tt="none" fw={400}>
                      Prywatny
                    </Badge>
                  )}
                </Group>

                <Group gap="xs" wrap="nowrap">
                  {!person.isOwnProfile && (
                    <FollowButton
                      userId={person.id}
                      followStatus={person.followStatus}
                      isPrivate={person.isPrivate}
                      size="compact-xs"
                    />
                  )}
                  {isOwnProfile && mode === 'followers' && (
                    <Button
                      size="compact-xs"
                      variant="subtle"
                      color="red"
                      loading={removing}
                      onClick={() => removeFollowerMutation.mutate(person.id)}
                    >
                      Usuń
                    </Button>
                  )}
                </Group>
              </Group>
            </Paper>
          )
        })}
      </Stack>
    )
  }

  return (
    <Modal opened={opened} onClose={onClose} title={title} size="md">
      {content}
    </Modal>
  )
}

export default FollowListModal