import { useState } from 'react'
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { Link } from 'react-router'
import { getPerfumeDetails } from '../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import { LIKE_LEVELS } from '../shelf/shelfState.js'
import { SHELF_VIEWS, selectSectionItems } from '../shelf/shelfViews.js'
import { useUserShelf } from './useProfile.js'

const ALL_SECTIONS = Object.values(SHELF_VIEWS).flatMap((view) => view.sections)
const FILTER_ALL = 'all'

const PLACEMENT_BADGES = {
  collection: { label: 'W kolekcji', color: 'bronze' },
  wishlist: { label: 'Na liście życzeń', color: 'gray' },
}

function getOpinionBadge(entry) {
  if (entry.opinion === 'liked') {
    const level = LIKE_LEVELS.find((item) => item.strength === entry.likeStrength)
    return { label: level?.label ?? 'Lubiane', color: 'green' }
  }
  if (entry.opinion === 'disliked') {
    return { label: 'Nielubiane', color: 'red' }
  }
  return null
}

function ProfileShelfCard({ item }) {
  const { perfume, entry } = item
  const perfumePath = `/perfumes/${perfume.id}`
  const placementBadge = PLACEMENT_BADGES[entry.placement] ?? null
  const opinionBadge = getOpinionBadge(entry)

  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="sm" h="100%">
        <Group gap="md" align="flex-start" wrap="nowrap">
          <Link to={perfumePath} tabIndex={-1} aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
            <PerfumeCover familyId={perfume.family.id} width={56} height={70} />
          </Link>
          <Stack gap={2} style={{ minWidth: 0 }}>
            <Text className="app-brand" lineClamp={1}>
              {perfume.brand.name}
            </Text>
            <Anchor
              component={Link}
              to={perfumePath}
              className="app-name"
              c="inherit"
              underline="hover"
              lineClamp={2}
            >
              {perfume.name}
            </Anchor>
          </Stack>
        </Group>

        <Group gap={6}>
          {placementBadge && (
            <Badge variant="outline" color={placementBadge.color} tt="none" fw={400}>
              {placementBadge.label}
            </Badge>
          )}
          {opinionBadge && (
            <Badge variant="outline" color={opinionBadge.color} tt="none" fw={400}>
              {opinionBadge.label}
            </Badge>
          )}
          {getPerfumeDetails(perfume).map((detail) => (
            <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
              {detail}
            </Badge>
          ))}
        </Group>
      </Stack>
    </Paper>
  )
}

function ProfileShelf({ userId, canViewPosts, canViewShelf, isOwnProfile, active = true }) {
  const [sectionFilter, setSectionFilter] = useState(FILTER_ALL)
  const { data, isPending, isError, error, refetch } = useUserShelf(userId, {
    enabled: active && canViewShelf,
  })

  if (!canViewPosts) {
    return (
      <Paper withBorder p="lg" radius="md">
        <Stack gap={4}>
          <Title order={4} fz="1rem">
            Ten profil jest prywatny
          </Title>
          <Text size="sm" c="dimmed">
            Wyślij prośbę o obserwowanie i poczekaj na akceptację, aby sprawdzić półkę tego użytkownika.
          </Text>
        </Stack>
      </Paper>
    )
  }

  if (!canViewShelf) {
    return (
      <Paper withBorder p="lg" radius="md">
        <Stack gap={4}>
          <Title order={4} fz="1rem">
            Półka tego użytkownika jest prywatna
          </Title>
          <Text size="sm" c="dimmed">
            Właściciel profilu ukrył swoją kolekcję perfum przed innymi użytkownikami.
          </Text>
        </Stack>
      </Paper>
    )
  }

  if (isError) {
    return (
      <Alert color="red" title="Nie udało się pobrać półki">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  }

  if (isPending || !data) {
    return (
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} height={140} radius="md" />
        ))}
      </SimpleGrid>
    )
  }

  const allItems = data.items
  if (allItems.length === 0) {
    return (
      <Stack gap="xs" align="flex-start">
        <Text size="sm" c="dimmed">
          {isOwnProfile
            ? 'Twoja półka jest pusta. Oznacz perfumy w katalogu, aby się tu pojawiły.'
            : 'Ten użytkownik nie dodał jeszcze żadnych perfum na swoją półkę.'}
        </Text>
        {isOwnProfile && (
          <Button component={Link} to="/catalog" variant="light" size="xs">
            Przejrzyj katalog
          </Button>
        )}
      </Stack>
    )
  }

  const selectedSection = ALL_SECTIONS.find((section) => section.id === sectionFilter)
  const visibleItems = selectedSection ? selectSectionItems(allItems, selectedSection) : allItems
  const filterOptions = [
    { value: FILTER_ALL, label: `Wszystko (${allItems.length})` },
    ...ALL_SECTIONS.map((section) => ({
      value: section.id,
      label: `${section.title} (${allItems.filter((item) => section.matches(item.entry)).length})`,
    })),
  ]

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center" gap="sm" wrap="wrap">
        <SegmentedControl
          aria-label="Filtr sekcji półki"
          size="xs"
          value={sectionFilter}
          onChange={setSectionFilter}
          data={filterOptions}
        />
        {isOwnProfile && (
          <Button component={Link} to="/shelf" variant="default" size="xs">
            Zarządzaj półką
          </Button>
        )}
      </Group>

      {visibleItems.length === 0 ? (
        <Text size="sm" c="dimmed">
          Brak perfum w wybranej sekcji.
        </Text>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          {visibleItems.map((item) => (
            <ProfileShelfCard key={item.perfume.id} item={item} />
          ))}
        </SimpleGrid>
      )}
    </Stack>
  )
}

export default ProfileShelf