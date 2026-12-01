import { Badge, Group, Skeleton, Stack, Text, Tooltip } from '@mantine/core'
import { Link } from 'react-router'
import { useFamilies } from '../catalog/filters/useDictionaries.js'
import { getFamilyColors } from '../shared/perfume/familyColors.js'
import { getDisplayName } from '../shared/perfume/names.js'

const MAX_SIGNATURE_NOTES = 6

function getSignatureNotes(frequentNotes, favouriteNotes) {
  const frequentIds = new Set(frequentNotes.map((item) => item.generalNote.id))
  return favouriteNotes
    .filter((item) => frequentIds.has(item.generalNote.id))
    .map((item) => item.generalNote)
    .slice(0, MAX_SIGNATURE_NOTES)
}

function SignatureNotes({ collectionTotal, likedTotal, frequentNotes, favouriteNotes }) {
  const notes = getSignatureNotes(frequentNotes, favouriteNotes)

  let content
  if (collectionTotal === 0 || likedTotal === 0) {
    content = (
      <Text size="sm" c="dimmed">
        Dodaj perfumy do kolekcji i oznacz Lubiane, a pokażemy Twoje sygnaturowe nuty.
      </Text>
    )
  } else if (notes.length === 0) {
    content = (
      <Text size="sm" c="dimmed">
        Na razie żadna nuta nie wyróżnia się jednocześnie w kolekcji i wśród Lubianych.
      </Text>
    )
  } else {
    content = (
      <Group gap="xs">
        {notes.map((note) => {
          const { main, other } = getDisplayName(note)
          return (
            <Tooltip
              key={note.id}
              label={`Pokaż w katalogu perfumy z nutą „${other ? `${main} · ${other}` : main}”`}
              openDelay={300}
              withArrow
            >
              <Badge component={Link} to={`/catalog?notes=${note.id}`} variant="light" size="lg" radius="xl" tt="none" fw={500} style={{ cursor: 'pointer' }}>
                {main}
              </Badge>
            </Tooltip>
          )
        })}
      </Group>
    )
  }

  return (
    <Stack gap={6}>
      <div>
        <Text size="sm" fw={600}>
          Twoje sygnatury
        </Text>
        <Text size="xs" c="dimmed">
          Nuty, które wyróżniają się zarówno w kolekcji, jak i wśród Lubianych.
        </Text>
      </div>
      {content}
    </Stack>
  )
}

function FamiliesToDiscover({ collectionTotal, ownedFamilyIds }) {
  const { data: families, isPending, isError } = useFamilies()

  let content
  if (collectionTotal === 0) {
    content = (
      <Text size="sm" c="dimmed">
        Dodaj perfumy do kolekcji, a pokażemy, których rodzin zapachowych jeszcze nie masz.
      </Text>
    )
  } else if (isPending) {
    content = <Skeleton height={28} radius="xl" />
  } else if (isError) {
    content = (
      <Text size="sm" c="dimmed">
        Nie udało się pobrać listy rodzin zapachowych.
      </Text>
    )
  } else {
    const missing = families.filter((family) => !ownedFamilyIds.has(family.id))
    content =
      missing.length === 0 ? (
        <Text size="sm" c="dimmed">
          Masz w kolekcji perfumy z każdej rodziny zapachowej.
        </Text>
      ) : (
        <Group gap="xs">
          {missing.map((family) => {
            const colors = getFamilyColors(family.id)
            return (
              <Tooltip
                key={family.id}
                label={family.description || `Pokaż w katalogu perfumy z rodziny „${family.name}”`}
                multiline
                w={260}
                openDelay={300}
                withArrow
              >
                <Badge
                  component={Link}
                  to={`/catalog?family=${family.id}`}
                  size="lg"
                  radius="xl"
                  tt="none"
                  fw={500}
                  style={{ backgroundColor: colors.background, color: colors.ink, cursor: 'pointer' }}
                >
                  {family.name}
                </Badge>
              </Tooltip>
            )
          })}
        </Group>
      )
  }

  return (
    <Stack gap={6}>
      <div>
        <Text size="sm" fw={600}>
          Rodziny do odkrycia
        </Text>
        <Text size="xs" c="dimmed">
          Rodziny zapachowe, z których nie masz jeszcze żadnych perfum.
        </Text>
      </div>
      {content}
    </Stack>
  )
}

function DiscoverySection({ stats }) {
  const ownedFamilyIds = new Set(stats.families.map((family) => family.id))

  return (
    <Stack gap="lg">
      <SignatureNotes
        collectionTotal={stats.collectionTotal}
        likedTotal={stats.likedTotal}
        frequentNotes={stats.frequentNotes}
        favouriteNotes={stats.favouriteNotes}
      />
      <FamiliesToDiscover collectionTotal={stats.collectionTotal} ownedFamilyIds={ownedFamilyIds} />
    </Stack>
  )
}

export default DiscoverySection