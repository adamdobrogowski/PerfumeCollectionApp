import { Alert, Button, Collapse, Group, Paper, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core'
import { useLocalStorage, useMediaQuery } from '@mantine/hooks'
import CardSection from '../perfume/CardSection.jsx'
import FamilyBars from './FamilyBars.jsx'
import DiscoverySection from './DiscoverySection.jsx'
import NoteBars from './NoteBars.jsx'
import { useShelfStats } from './useShelfStats.js'

const STORAGE_KEY = 'shelf-stats-expanded'
const COLUMNS = { base: 1, md: 3 }

function ShelfStatsPanel() {
  const { data, isPending, isError, error, refetch } = useShelfStats()
  const isMobile = useMediaQuery('(max-width: 47.99em)', false, { getInitialValueInEffect: false })
  const [expanded, setExpanded] = useLocalStorage({
    key: STORAGE_KEY,
    defaultValue: !isMobile,
    getInitialValueInEffect: false,
  })

  let body
  if (isError) {
    body = (
      <Alert color="red" title="Nie udało się pobrać statystyk półki">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (isPending) {
    body = (
      <SimpleGrid cols={COLUMNS}>
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} height={220} radius="md" />
        ))}
      </SimpleGrid>
    )
  } else {
    body = (
      <SimpleGrid cols={COLUMNS}>
        <CardSection title="Rodziny zapachowe" hint="Liczba perfum i udział w kolekcji">
          <FamilyBars families={data.families} collectionTotal={data.collectionTotal} />
        </CardSection>
        <CardSection title="Nuty" hint="W kolekcji i w Twoich Lubianych">
          <NoteBars
            collectionTotal={data.collectionTotal}
            likedTotal={data.likedTotal}
            frequentNotes={data.frequentNotes}
            favouriteNotes={data.favouriteNotes}
          />
        </CardSection>
        <CardSection title="Odkrywanie" hint="Co lubisz i czego jeszcze nie masz">
          <DiscoverySection stats={data} />
        </CardSection>
      </SimpleGrid>
    )
  }

  return (
    <Stack gap="sm">
      <Paper withBorder p="md">
        <Group justify="space-between" wrap="nowrap" gap="md">
          <div>
            <Title order={2}>Statystyki półki</Title>
            <Text size="sm" c="dimmed" visibleFrom="sm">
              Rodziny zapachowe, ulubione nuty i to, czego jeszcze nie masz.
            </Text>
          </div>
          <Button
            variant="light"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            rightSection={<span aria-hidden="true">{expanded ? '▴' : '▾'}</span>}
          >
            {expanded ? 'Zwiń' : 'Rozwiń'}
          </Button>
        </Group>
      </Paper>
      <Collapse expanded={expanded}>{body}</Collapse>
    </Stack>
  )
}

export default ShelfStatsPanel