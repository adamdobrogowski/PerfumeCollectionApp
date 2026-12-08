import { Badge, Button, Group, Paper, Stack, Text } from '@mantine/core'

function formatDate(value) {
  return new Date(value).toLocaleDateString('pl-PL')
}

function AdminUserCard({ user, busy, onBlock, onUnblock }) {
  const canBlock = user.role !== 'admin' && !user.isSelf
  const accountInfo = user.isBlocked
    ? `Konto od ${formatDate(user.createdAt)} · zablokowane ${formatDate(user.blockedAt)}`
    : `Konto od ${formatDate(user.createdAt)}`

  return (
    <Paper withBorder p="md">
      <Group justify="space-between" align="flex-start" gap="md">
        <Stack gap={6} style={{ minWidth: 0 }}>
          <Group gap="xs">
            {user.displayName ? (
              <Text fw={600} style={{ overflowWrap: 'anywhere' }}>
                {user.displayName}
              </Text>
            ) : (
              <Text fs="italic" c="dimmed">
                brak profilu
              </Text>
            )}
            {user.role === 'admin' && (
              <Badge variant="light" color="grape" tt="none" fw={400}>
                Administrator
              </Badge>
            )}
            {user.isBlocked && (
              <Badge variant="light" color="red" tt="none" fw={400}>
                Zablokowany
              </Badge>
            )}
          </Group>
          <Text size="xs" c="dimmed">
            {accountInfo}
          </Text>
          <Text size="xs" c="dimmed">
            Posty: {user.postsCount} · Komentarze: {user.commentsCount} · Recenzje: {user.reviewsCount}
          </Text>
        </Stack>
        {user.isBlocked ? (
          <Button variant="default" size="xs" loading={busy} onClick={onUnblock}>
            Odblokuj
          </Button>
        ) : (
          canBlock && (
            <Button variant="light" color="red" size="xs" loading={busy} onClick={onBlock}>
              Zablokuj
            </Button>
          )
        )}
      </Group>
    </Paper>
  )
}

export default AdminUserCard