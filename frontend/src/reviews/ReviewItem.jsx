import { Badge, Button, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import { LEVEL_LABELS } from '../notes/noteRules.js'
import ReviewStars from './ReviewStars.jsx'
import ReportButton from '../reports/ReportButton.jsx'

function ReviewItem({ review, own = false, busy = false, onEdit, onDelete, onAdminDelete }) {
  const levels = [
    review.longevity !== null && `Trwałość: ${LEVEL_LABELS[review.longevity]}`, 
    review.projection !== null && `Projekcja: ${LEVEL_LABELS[review.projection]}`,
  ].filter(Boolean)
  const date = new Date(review.createdAt).toLocaleDateString('pl-PL')

  return (
    <Paper
      withBorder
      p="md"
      style={own ? { borderColor: 'var(--mantine-color-bronze-filled)' } : undefined}
    >
      <Stack gap="xs">
        <Group justify="space-between" align="center" gap="xs">
          <ReviewStars rating={review.rating} />
          {own && (
            <Badge variant="light" tt="none" fw={400}>
              Twoja recenzja
            </Badge>
          )}
          {onAdminDelete && (
            <Button variant="subtle" color="red" size="xs" disabled={busy} onClick={onAdminDelete}>
              Usuń jako administrator
            </Button>
          )}
          {!own && !onAdminDelete && <ReportButton targetType="review" targetId={review.id} />}
        </Group>
        <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {review.body}
        </Text>
        {levels.length > 0 && (
          <Group gap={6}>
            {levels.map((level) => (
              <Badge key={level} variant="light" color="gray" tt="none" fw={400}>
                {level}
              </Badge>
            ))}
          </Group>
        )}
        <Text size="xs" c="dimmed">
          {own ? (
            `Dodano ${date}`
          ) : review.author?.id ? (
            <>
              <Text
                component={Link}
                to={`/profiles/${review.author.id}`}
                inherit
                fw={500}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                {review.author.displayName}
              </Text>
              {` · ${date}`}
            </>
          ) : (
            `${review.author.displayName} · ${date}`
          )}
        </Text>
        {own && (
          <Group gap="xs">
            <Button variant="default" size="xs" disabled={busy} onClick={onEdit}>
              Edytuj
            </Button>
            <Button variant="subtle" color="red" size="xs" disabled={busy} onClick={onDelete}>
              Usuń
            </Button>
          </Group>
        )}
      </Stack>
    </Paper>
  )
}

export default ReviewItem