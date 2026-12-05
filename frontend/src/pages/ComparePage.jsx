import { Alert, Badge, Button, Container, Group, Paper, SimpleGrid, Skeleton, Stack, Text, Title, Tooltip } from '@mantine/core'
import { useLocation, useNavigate, useParams } from 'react-router'
import { parseId } from '../catalog/filters/filters.js'
import ComparedPerfume from '../matching/comparison/ComparedPerfume.jsx'
import { countAccords, countNotes } from '../matching/comparison/compareStats.js'
import { useComparison } from '../matching/comparison/useComparison.js'
import { MATCH_LEVELS } from '../matching/matchTexts.js'

function CompareSummary({ comparison }) {
  const level = comparison.level ? MATCH_LEVELS[comparison.level] : null
  const sourceNotes = countNotes(comparison.source.notes)
  const otherNotes = countNotes(comparison.other.notes)
  const sourceAccords = countAccords(comparison.source.accords)
  const otherAccords = countAccords(comparison.other.accords)

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="xs">
        <Group gap="xs">
          <Text size="sm">Podobieństwo zapachu:</Text>
          {level ? (
            <Tooltip label={level.description} openDelay={300} withArrow multiline w={240}>
              <Badge color={level.color} variant={level.variant ?? 'light'} tt="none">
                {level.label}
              </Badge>
            </Tooltip>
          ) : (
            <Text size="sm" c="dimmed">
              brak wyraźnego podobieństwa
            </Text>
          )}
        </Group>
        <Text size="sm">
          Wspólne nuty:{' '}
          <Text span fw={600}>
            {sourceNotes.shared}
          </Text>{' '}
          (oryginał ma ich {sourceNotes.total}, zamiennik {otherNotes.total})
        </Text>
        <Text size="sm">
          Wspólne akordy:{' '}
          <Text span fw={600}>
            {sourceAccords.shared}
          </Text>{' '}
          (oryginał ma ich {sourceAccords.total}, zamiennik {otherAccords.total})
        </Text>
        <Text size="xs" c="dimmed">
          Znacznik ✓ i obwódka oznaczają nuty i akordy wspólne dla obu perfum.
        </Text>
      </Stack>
    </Paper>
  )
}

function CompareSkeleton() {
  return (
    <Stack gap="md">
      <Skeleton height={110} radius="md" />
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <Skeleton height={420} radius="md" />
        <Skeleton height={420} radius="md" />
      </SimpleGrid>
    </Stack>
  )
}

function ComparePage() {
  const { id: rawId, otherId: rawOtherId } = useParams()
  const id = parseId(rawId ?? null)
  const otherId = parseId(rawOtherId ?? null)
  const location = useLocation()
  const navigate = useNavigate()
  const { data, isPending, isError, error, refetch } = useComparison(id, otherId)

  function handleBack() {
    if (location.key === 'default') {
      navigate(id === null ? '/catalog' : `/perfumes/${id}/matches`)
    } else {
      navigate(-1)
    }
  }

  let content
  if (id === null || otherId === null || (isError && error.status === 404)) {
    content = <Title order={3}>Nie znaleziono perfum</Title>
  } else if (isError) {
    content = (
      <Alert color="red" title="Nie udało się porównać perfum">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (isPending) {
    content = <CompareSkeleton />
  } else {
    content = (
      <Stack gap="md">
        <CompareSummary comparison={data} />
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          <ComparedPerfume role="Oryginał" perfume={data.source} />
          <ComparedPerfume role="Zamiennik" perfume={data.other} />
        </SimpleGrid>
      </Stack>
    )
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="md">
        <Group gap="sm">
          <Button variant="subtle" size="compact-sm" ml={-8} onClick={handleBack}>
            ← Wróć
          </Button>
          <Title order={2}>Porównanie perfum</Title>
        </Group>
        {content}
      </Stack>
    </Container>
  )
}

export default ComparePage