import { useSessionStorage } from '@mantine/hooks'
import { Alert, Anchor, Button, Container, Skeleton, Stack, Text, Title } from '@mantine/core'
import { Link, useParams } from 'react-router'
import { parseId } from '../catalog/filters/filters.js'
import MatchOptions from '../matching/MatchOptions.jsx'
import MatchRow from '../matching/MatchRow.jsx'
import { useMatchSearch } from '../matching/useMatchSearch.js'
import { DEFAULT_OPTIONS, buildMatchRequest, deserializeMatchOptions } from '../matching/matchRequest.js'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'

function MatchesView({ perfumeId }) {
  const [options, setOptions] = useSessionStorage({
    key: `matches-options:${perfumeId}`,
    defaultValue: DEFAULT_OPTIONS,
    deserialize: deserializeMatchOptions,
    getInitialValueInEffect: false,
  })
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useMatchSearch(perfumeId, buildMatchRequest(options))

  if (isError && error.status === 404) {
    return <Title order={3}>Nie znaleziono perfum</Title>
  }

  const source = data?.pages[0].source
  const results = data ? data.pages.flatMap((page) => page.results) : []

  let content
  if (isError) {
    content = (
      <Alert color="red" title="Nie udało się wyszukać zamienników">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (isPending) {
    content = (
      <Stack gap="md">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} height={130} radius="md" />
        ))}
      </Stack>
    )
  } else if (results.length === 0) {
    content = (
      <Text c="dimmed">
        Nie znaleźliśmy perfum o choćby luźnym podobieństwie do oryginału przy tych ustawieniach. Spróbuj wyłączyć „Ukryj
        to, co już znam” albo „Wyklucz markę oryginału” lub poluzować filtry.
      </Text>
    )
  } else {
    content = (
      <>
        {results[0].level === 'loose' && (
          <Alert color="gray" title="Brak bliskich zamienników">
            Przy tych ustawieniach nie ma bliskich zamienników. Pokazujemy najbliższe perfumy, ale to tylko luźne
            podobieństwo.
          </Alert>
        )}
        <Text size="sm" c="dimmed">
          Od najbardziej podobnych do oryginału.
        </Text>
        <Stack gap="md" style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
          {results.map((perfume) => (
            <MatchRow key={perfume.perfumeId} perfume={perfume} sourceId={perfumeId} />
          ))}
        </Stack>
        {hasNextPage && !isPlaceholderData && (
          <Button variant="default" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>
            Pokaż więcej
          </Button>
        )}
      </>
    )
  }

  const subtitle = source ? (
    <>
      Perfumy podobne do:{' '}
      <Anchor component={Link} to={`/perfumes/${source.id}`} inherit fw={500}>
        {source.brand.name} {source.name}
      </Anchor>
    </>
  ) : (
    'Wczytujemy oryginał…'
  )

  return (
    <Stack gap="md">
      <PageHeader title="Zamienniki" subtitle={subtitle} />
      <MatchOptions options={options} onChange={setOptions} sourceBrandId={source?.brand.id} />
      {content}
    </Stack>
  )
}

function MatchesPage() {
  const { id: rawId } = useParams()
  const id = parseId(rawId ?? null)

  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <Stack gap="md">
        <Button
          component={Link}
          to={`/perfumes/${rawId}`}
          variant="subtle"
          size="compact-sm"
          ml={-8}
          style={{ alignSelf: 'flex-start' }}
        >
          ← Wróć do karty perfum
        </Button>
        {id === null ? <Title order={3}>Nie znaleziono perfum</Title> : <MatchesView key={id} perfumeId={id} />}
      </Stack>
    </Container>
  )
}

export default MatchesPage