import { Fragment, useState } from 'react'
import { Anchor, Button, Collapse, Group, SimpleGrid, Stack, Text, Title, useMatches } from '@mantine/core'
import { Link } from 'react-router'
import DiscoverCard from './DiscoverCard.jsx'
import { SECTION_SCROLL_OFFSET, scrollToSection } from './sections.js'

const GRID_COLUMNS = { base: 1, sm: 2, md: 3, xl: 4 }
const FIRST_PORTION = { base: 6, xl: 8 }
const NEXT_PORTION = 12

function splitIntoPortions(perfumes, firstCount) {
  const portions = []
  for (let start = firstCount; start < perfumes.length; start += NEXT_PORTION) {
    portions.push(perfumes.slice(start, start + NEXT_PORTION))
  }
  return portions
}

function CardGrid({ perfumes }) {
  return (
    <SimpleGrid cols={GRID_COLUMNS} spacing="md">
      {perfumes.map((perfume) => (
        <DiscoverCard key={perfume.perfumeId} perfume={perfume} />
      ))}
    </SimpleGrid>
  )
}

function DiscoverSection({ section, anchorId }) {
  const [openedPortions, setOpenedPortions] = useState(0)
  const firstCount = useMatches(FIRST_PORTION)
  const firstPortion = section.perfumes.slice(0, firstCount)
  const extraPortions = splitIntoPortions(section.perfumes, firstCount)
  const hasMore = openedPortions < extraPortions.length
  const canCollapse = openedPortions > 0
  const basedOn = section.basedOn ?? []
  const otherLikedCount = section.likedCount - basedOn.length

  function handleCollapse() {
    setOpenedPortions(0)
    scrollToSection(anchorId)
  }

  return (
    <Stack gap="sm" id={anchorId} style={{ scrollMarginTop: SECTION_SCROLL_OFFSET }}>
      <Stack gap={2}>
        <Title order={2}>{section.clusterName ?? 'Twoje zapachy'}</Title>
        {basedOn.length > 0 ? (
          <Text size="sm" c="dimmed">
            Bo lubisz:{' '}
            {basedOn.map((liked, index) => (
              <Fragment key={liked.perfumeId}>
                {index > 0 && ', '}
                <Anchor component={Link} to={`/perfumes/${liked.perfumeId}`} size="sm" c="dimmed" underline="hover">
                  {liked.brand.name} {liked.name}
                </Anchor>
              </Fragment>
            ))}
            {otherLikedCount > 0 && ` (+${otherLikedCount})`}
          </Text>
        ) : (
          <Text size="sm" c="dimmed">
            Lubiane w tym obszarze: {section.likedCount}
          </Text>
        )}
        {section.confidence === 'low' && (
          <Text size="sm" c="dimmed">
            Ta sekcja opiera się na niewielu perfumach.{' '}
            <Anchor component={Link} to="/catalog" size="sm">
              Dodaj więcej Lubianych
            </Anchor>
            , żeby była trafniejsza.
          </Text>
        )}
      </Stack>

      <Stack gap="md">
        <CardGrid perfumes={firstPortion} />
        {extraPortions.map((portion, index) => (
          <Collapse key={index} expanded={index < openedPortions}>
            <CardGrid perfumes={portion} />
          </Collapse>
        ))}
      </Stack>

      {(hasMore || canCollapse) && (
        <Group gap="xs">
          {hasMore && (
            <Button variant="default" onClick={() => setOpenedPortions((current) => current + 1)}>
              Pokaż więcej
            </Button>
          )}
          {canCollapse && (
            <Button variant="subtle" color="gray" onClick={handleCollapse}>
              Pokaż mniej
            </Button>
          )}
        </Group>
      )}
    </Stack>
  )
}

export default DiscoverSection