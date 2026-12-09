import { Alert, Badge, Button, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import { formatDateTime } from '../feed/feedLabels.js'
import {
  useAcceptFollowRequest,
  useFollowRequests,
  useRejectFollowRequest,
} from './useFollows.js'

function FollowRequestsSection({ enabled = true }) {
  const { data, isPending, isError, error, refetch } = useFollowRequests({ enabled })
  const acceptMutation = useAcceptFollowRequest()
  const rejectMutation = useRejectFollowRequest()

  if (!enabled) {
    return null
  }

  const items = data?.items ?? []

  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Title order={4} fz="1rem">
            Prośby o obserwowanie
          </Title>
          {items.length > 0 && (
            <Badge variant="filled" size="sm">
              {items.length}
            </Badge>
          )}
        </Group>

        {isError ? (
          <Alert color="red" py="xs">
            <Group justify="space-between" gap="xs">
              <Text size="xs">{error.message}</Text>
              <Button size="compact-xs" variant="default" onClick={() => refetch()}>
                Ponów
              </Button>
            </Group>
          </Alert>
        ) : isPending ? (
          <Group gap="xs" py="xs">
            <Loader size="xs" />
            <Text size="xs" c="dimmed">
              Wczytuję prośby…
            </Text>
          </Group>
        ) : items.length === 0 ? (
          <Text size="sm" c="dimmed">
            Brak oczekujących próśb o obserwowanie.
          </Text>
        ) : (
          <Stack gap="xs">
            {items.map((request) => {
              const followerId = request.user.id
              const accepting = acceptMutation.isPending && acceptMutation.variables === followerId
              const rejecting = rejectMutation.isPending && rejectMutation.variables === followerId
              const busy = accepting || rejecting

              return (
                <Paper key={followerId} withBorder p="xs" radius="sm">
                  <Group justify="space-between" align="center" gap="sm" wrap="wrap">
                    <Stack gap={2}>
                      <Text
                        component={Link}
                        to={`/profiles/${followerId}`}
                        size="sm"
                        fw={600}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                      >
                        {request.user.displayName}
                      </Text>
                      <Text size="xs" c="dimmed">
                        Wysłano {formatDateTime(request.createdAt)}
                      </Text>
                    </Stack>

                    <Group gap="xs">
                      <Button
                        size="compact-xs"
                        loading={accepting}
                        disabled={busy && !accepting}
                        onClick={() => acceptMutation.mutate(followerId)}
                      >
                        Akceptuj
                      </Button>
                      <Button
                        size="compact-xs"
                        variant="default"
                        loading={rejecting}
                        disabled={busy && !rejecting}
                        onClick={() => rejectMutation.mutate(followerId)}
                      >
                        Odrzuć
                      </Button>
                    </Group>
                  </Group>
                </Paper>
              )
            })}
          </Stack>
        )}
      </Stack>
    </Paper>
  )
}

export default FollowRequestsSection