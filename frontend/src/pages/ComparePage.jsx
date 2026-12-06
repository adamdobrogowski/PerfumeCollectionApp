import { Alert, Badge, Button, Container, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core'
import { useLocation, useNavigate, useParams } from 'react-router'
import { parseId } from '../catalog/filters/filters.js'
import ComparedPerfume from '../matching/comparison/ComparedPerfume.jsx'
import { countAccords, countNotes } from '../matching/comparison/compareStats.js'
import { useComparison } from '../matching/comparison/useComparison.js'
import { MATCH_LEVELS } from '../matching/matchTexts.js'
import PageHeader from '../shared/ui/PageHeader.jsx'
import StatCard from '../shared/ui/StatCard.jsx'

function CompareSummary({ comparison }) {
  const level = comparison.level ? MATCH_LEVELS[comparison.level] : null
  const sourceNotes = countNotes(comparison.source.notes)
  const otherNotes = countNotes(comparison.other.notes)
  const sourceAccords = countAccords(comparison.source.accords)
  const otherAccords = countAccords(comparison.other.accords)

  return (
    <Stack gap="xs">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        <StatCard
          label="Podobieństwo zapachu"
          value={
            level ? (
              <Badge size="lg" ff="text" color={level.color} variant={level.variant ?? 'light'} tt="none">
                {level.label}
              </Badge>
            ) : (
              <Text span ff="text" fz="md" fw={500} c="dimmed">
                brak wyraźnego podobieństwa
              </Text>
            )
          }
          hint={level?.description}
        />
        <StatCard
          label="Wspólne nuty"
          value={sourceNotes.shared}
          hint={`Oryginał ma ich ${sourceNotes.total}, zamiennik ${otherNotes.total}`}
        />
        <StatCard
          label="Wspólne akordy"
          value={sourceAccords.shared}
          hint={`Oryginał ma ich ${sourceAccords.total}, zamiennik ${otherAccords.total}`}
        />
      </SimpleGrid>
      <Text size="xs" c="dimmed">
        Znacznik ✓ i obwódka oznaczają nuty i akordy wspólne dla obu perfum.
      </Text>
    </Stack>
  )
}

function CompareSkeleton() {
  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} height={100} radius="md" />
        ))}
      </SimpleGrid>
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
          <ComparedPerfume role="Zamiennik" accent perfume={data.other} />
        </SimpleGrid>
      </Stack>
    )
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="md">
        <Button variant="subtle" size="compact-sm" ml={-8} onClick={handleBack} style={{ alignSelf: 'flex-start' }}>
          ← Wróć
        </Button>
        <PageHeader title="Porównanie perfum" subtitle="Oryginał i zamiennik obok siebie." />
        {content}
      </Stack>
    </Container>
  )
}

export default ComparePage