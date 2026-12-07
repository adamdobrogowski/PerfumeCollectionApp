import { Group, Text } from '@mantine/core'

const STAR_COUNT = 5

function ReviewStars({ rating }) {
  return (
    <Group gap={8} wrap="nowrap" role="img" aria-label={`Ocena: ${rating} na ${STAR_COUNT}`}>
      <Text component="span" aria-hidden="true" c="bronze" style={{ letterSpacing: 2, whiteSpace: 'nowrap' }}>
        {'★'.repeat(rating)}
        {'☆'.repeat(STAR_COUNT - rating)}
      </Text>
      <Text component="span" size="sm" fw={500}>
        {rating}/{STAR_COUNT}
      </Text>
    </Group>
  )
}

export default ReviewStars