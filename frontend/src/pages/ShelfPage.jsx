import { useState } from 'react'
import {
  Alert,
  Button,
  Container,
  Group,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { useLocalStorage } from '@mantine/hooks'
import { Link, useSearchParams } from 'react-router'
import { normalizeText } from '../catalog/filters/options.js'
import AppIcon from '../layout/icons.jsx'
import ShelfCard from '../shelf/ShelfCard.jsx'
import ShelfSectionHeader from '../shelf/ShelfSectionHeader.jsx'
import { DEFAULT_GROUPING, GROUPINGS, groupItems } from '../shelf/shelfGrouping.js'
import { SHELF_VIEWS, selectSectionItems } from '../shelf/shelfViews.js'
import { useShelf } from '../shelf/useShelf.js'
import { getFamilyColors } from '../shared/perfume/familyColors.js'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { WIDE_PAGE_WIDTH } from '../shared/ui/pageWidth.js'
import StatCard from '../shared/ui/StatCard.jsx'
import ShelfStatsPanel from '../stats/ShelfStatsPanel.jsx'

const DEFAULT_VIEW = 'organization'
const SECTION_FILTER_ALL = 'all'
const VIEW_OPTIONS = Object.entries(SHELF_VIEWS).map(([value, view]) => ({ value, label: view.label }))
const GROUPING_OPTIONS = Object.entries(GROUPINGS).map(([value, grouping]) => ({ value, label: grouping.label }))
const ALL_SECTIONS = Object.values(SHELF_VIEWS).flatMap((view) => view.sections)
const GRID_COLUMNS = { base: 1, sm: 2, md: 3, xl: 4 }

function GroupHeading({ group }) {
  return (
    <Group gap="xs" align="center">
      {group.familyId !== null && (
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: 12,
            height: 12,
            borderRadius: 3,
            backgroundColor: getFamilyColors(group.familyId).ink,
          }}
        />
      )}
      <Title order={3} fz="1rem" fw={600}>
        {group.name}
      </Title>
      <Text size="sm" c="dimmed">
        {group.items.length}
      </Text>
    </Group>
  )
}

function ShelfPage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [storedGrouping, setGrouping] = useLocalStorage({
    key: 'shelf-grouping',
    defaultValue: DEFAULT_GROUPING,
    getInitialValueInEffect: false,
  })
  const grouping = Object.hasOwn(GROUPINGS, storedGrouping) ? storedGrouping : DEFAULT_GROUPING
  const requestedView = params.get('view')
  const viewId = Object.hasOwn(SHELF_VIEWS, requestedView) ? requestedView : DEFAULT_VIEW
  const view = SHELF_VIEWS[viewId]
  const requestedSection = params.get('section')
  const sectionFilter = view.sections.some((section) => section.id === requestedSection)
    ? requestedSection
    : SECTION_FILTER_ALL
  const { data, isPending, isError, error, refetch } = useShelf()
  const normalizedQuery = normalizeText(query.trim())

  function updateParams(nextViewId, nextSectionFilter) {
    const next = {}
    if (nextViewId !== DEFAULT_VIEW) {
      next.view = nextViewId
    }
    if (nextSectionFilter !== SECTION_FILTER_ALL) {
      next.section = nextSectionFilter
    }
    setParams(next, { replace: true })
  }

  function handleViewChange(value) {
    updateParams(value, SECTION_FILTER_ALL)
  }

  function handleSectionFilterChange(value) {
    updateParams(viewId, value)
  }

  function matchesQuery(item) {
    if (normalizedQuery === '') {
      return true
    }
    return normalizeText(`${item.perfume.brand.name} ${item.perfume.name}`).includes(normalizedQuery)
  }

  let content
  if (isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać półki">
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
      <Stack gap="lg">
        <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} height={84} radius="md" />
          ))}
        </SimpleGrid>
        <SimpleGrid cols={GRID_COLUMNS} spacing="md">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} height={170} radius="md" />
          ))}
        </SimpleGrid>
      </Stack>
    )
  } else if (data.items.length === 0) {
    content = (
      <Stack gap="xs" align="flex-start">
        <Text fw={500}>Twoja półka jest pusta</Text>
        <Text size="sm" c="dimmed">
          Oznacz perfumy na ich kartach w katalogu, a pojawią się tutaj.
        </Text>
        <Button component={Link} to="/catalog" variant="light">
          Przejrzyj katalog
        </Button>
      </Stack>
    )
  } else {
    const countBySection = new Map(
      ALL_SECTIONS.map((section) => [section.id, data.items.filter((item) => section.matches(item.entry)).length]),
    )
    const sectionOptions = [
      { value: SECTION_FILTER_ALL, label: 'Wszystko' },
      ...view.sections.map((section) => ({
        value: section.id,
        label: `${section.title} (${countBySection.get(section.id)})`,
      })),
    ]
    const visibleSections =
      sectionFilter === SECTION_FILTER_ALL ? view.sections : view.sections.filter((section) => section.id === sectionFilter)

    content = (
      <Stack gap="lg">
        <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
          {ALL_SECTIONS.map((section) => (
            <StatCard key={section.id} label={section.title} value={countBySection.get(section.id)} />
          ))}
        </SimpleGrid>

        <ShelfStatsPanel />

        <Stack gap="sm">
          <Group justify="space-between" gap="md">
            <SegmentedControl value={viewId} onChange={handleViewChange} data={VIEW_OPTIONS} />
            <Group gap="md">
              <Group gap="xs">
                <Text size="sm" c="dimmed">
                  Grupuj:
                </Text>
                <SegmentedControl
                  aria-label="Grupowanie perfum"
                  value={grouping}
                  onChange={setGrouping}
                  data={GROUPING_OPTIONS}
                />
              </Group>
              <TextInput
                w={{ base: '100%', sm: 280 }}
                placeholder="Filtruj półkę po marce lub nazwie"
                aria-label="Filtruj półkę"
                leftSection={<AppIcon name="search" size={16} />}
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                maxLength={100}
              />
            </Group>
          </Group>
          <Group gap="xs">
            <Text size="sm" c="dimmed">
              Pokaż:
            </Text>
            <SegmentedControl
              aria-label="Pokaż sekcję"
              value={sectionFilter}
              onChange={handleSectionFilterChange}
              data={sectionOptions}
            />
          </Group>
        </Stack>

        <Stack gap={40}>
          {visibleSections.map((section) => {
            const items = selectSectionItems(data.items, section).filter(matchesQuery)
            return (
              <Stack key={section.id} gap="xs">
                <ShelfSectionHeader section={section} count={items.length} />
                {items.length === 0 ? (
                  <Text size="sm" c="dimmed">
                    {normalizedQuery === '' ? section.empty : 'Brak pozycji pasujących do wyszukiwania.'}
                  </Text>
                ) : (
                  <Stack gap="lg">
                    {groupItems(items, grouping).map((group) => (
                      <Stack key={group.key} gap="xs">
                        {group.name !== null && <GroupHeading group={group} />}
                        <SimpleGrid cols={GRID_COLUMNS} spacing="md">
                          {group.items.map((item) => (
                            <ShelfCard key={item.perfume.id} item={item} sectionId={section.id} />
                          ))}
                        </SimpleGrid>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Stack>
            )
          })}
        </Stack>
      </Stack>
    )
  }

  return (
    <Container size={WIDE_PAGE_WIDTH} py="xl">
      <PageHeader title="Twoja półka" subtitle="Perfumy, które masz, chcesz mieć, lubisz i których unikasz." />
      {content}
    </Container>
  )
}

export default ShelfPage