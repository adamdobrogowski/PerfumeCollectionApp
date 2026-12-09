import { Anchor, Badge, Button, Group, Paper, Spoiler, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import ReviewStars from '../reviews/ReviewStars.jsx'

function formatDate(value) {
  return new Date(value).toLocaleDateString('pl-PL')
}

function AdminReviewCard({ review, busy, onDelete }) {
  const wasEdited = new Date(review.updatedAt).getTime() > new Date(review.createdAt).getTime()
  const dateInfo = wasEdited
    ? `Dodano ${formatDate(review.createdAt)} · edytowano ${formatDate(review.updatedAt)}`
    : `Dodano ${formatDate(review.createdAt)}`

  return (
    <Paper withBorder p="md">
      <Stack gap="xs">
        <Group justify="space-between" align="center" gap="xs">
          <ReviewStars rating={review.rating} />
          <Text size="xs" c="dimmed">
            {dateInfo}
          </Text>
        </Group>
        <Anchor
          component={Link}
          to={`/perfumes/${review.perfume.id}`}
          size="sm"
          fw={500}
          style={{ overflowWrap: 'anywhere' }}
        >
          {review.perfume.brand} · {review.perfume.name}
        </Anchor>
        <Spoiler maxHeight={96} showLabel="Pokaż całość" hideLabel="Zwiń">
          <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {review.body}
          </Text>
        </Spoiler>
        <Group justify="space-between" align="center" gap="xs">
          <Group gap="xs">
            {review.author.displayName ? (
              <Text size="xs" c="dimmed">
                Autor: {review.author.displayName}
              </Text>
            ) : (
              <Text size="xs" c="dimmed" fs="italic">
                Autor: brak profilu
              </Text>
            )}
            {review.author.isBlocked && (
              <Badge variant="light" color="red" tt="none" fw={400}>
                Zablokowany
              </Badge>
            )}
          </Group>
          <Button variant="subtle" color="red" size="xs" loading={busy} onClick={onDelete}>
            Usuń
          </Button>
        </Group>
      </Stack>
    </Paper>
  )
}

export default AdminReviewCard