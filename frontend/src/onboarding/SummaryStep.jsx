import { Alert, Badge, Button, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { LIKE_LEVELS } from '../shelf/shelfState.js'

const LEVEL_LABELS = Object.fromEntries(LIKE_LEVELS.map((level) => [level.strength, level.label]))

function perfumeName(perfume) {
  return `${perfume.brand.name} ${perfume.name}`
}

function SummaryStep({ liked, disliked, isSaving, error, onBack, onFinish }) {
  return (
    <Stack gap="md">
      <Text c="dimmed">
        Sprawdź swój wybór. Na jego podstawie przygotujemy pierwsze rekomendacje. Później możesz go zmienić na swojej
        półce.
      </Text>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <Paper withBorder p="lg">
          <Stack gap="xs">
            <Title order={2}>Lubiane ({liked.length})</Title>
            {liked.map(({ perfume, strength }) => (
              <Group key={perfume.id} justify="space-between" wrap="nowrap" gap="md">
                <Text size="sm">{perfumeName(perfume)}</Text>
                <Badge variant="light" tt="none" fw={500} style={{ flexShrink: 0 }}>
                  {LEVEL_LABELS[strength]}
                </Badge>
              </Group>
            ))}
          </Stack>
        </Paper>

        <Paper withBorder p="lg">
          <Stack gap="xs">
            <Title order={2}>Nielubiane ({disliked.length})</Title>
            {disliked.map((perfume) => (
              <Text key={perfume.id} size="sm">
                {perfumeName(perfume)}
              </Text>
            ))}
          </Stack>
        </Paper>
      </SimpleGrid>

      {error && (
        <Alert color="red" title="Nie udało się zakończyć">
          {error.message}
        </Alert>
      )}

      <Group justify="space-between">
        <Button variant="default" disabled={isSaving} onClick={onBack}>
          Wstecz
        </Button>
        <Button loading={isSaving} onClick={onFinish}>
          Zakończ
        </Button>
      </Group>
    </Stack>
  )
}

export default SummaryStep