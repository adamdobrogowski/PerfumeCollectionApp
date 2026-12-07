import { Anchor, Badge, Button, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { getPerfumeDetails } from '../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import LikeLevelMenu from './LikeLevelMenu.jsx'
import { REMOVE_CONFIRMATIONS } from './shelfConfirmations.js'
import { LIKE_LEVELS, withLiked, withoutOpinion, withoutPlacement } from './shelfState.js'
import { useSaveShelfEntry } from './useSaveShelfEntry.js'

const REMOVE_LABELS = {
  collection: 'Usuń z kolekcji',
  wishlist: 'Usuń z listy życzeń',
  disliked: 'Usuń z Nielubianych',
}

const PLACEMENT_BADGES = {
  collection: { label: 'W kolekcji', color: 'bronze' },
  wishlist: { label: 'Na liście życzeń', color: 'gray' },
}

function getStatusBadge(entry, sectionId) {
  const isOpinionView = sectionId === 'liked' || sectionId === 'disliked'
  if (isOpinionView) return PLACEMENT_BADGES[entry.placement] ?? null

  if (entry.opinion === 'liked') {
    const level = LIKE_LEVELS.find((item) => item.strength === entry.likeStrength)
    return { label: level?.label ?? 'Lubiane', color: 'green' }
  }
  if (entry.opinion === 'disliked') return { label: 'Nielubiane', color: 'red' }
  return null
}

function ShelfCard({ item, sectionId }) {
  const { perfume, entry } = item
  const save = useSaveShelfEntry(perfume.id)
  const busy = save.isPending
  const { ask, modalProps } = useConfirmation()
  const perfumePath = `/perfumes/${perfume.id}`
  const statusBadge = getStatusBadge(entry, sectionId)

  let actions
  if (sectionId === 'liked') {
    actions = (
      <LikeLevelMenu
        strength={entry.likeStrength}
        disabled={busy}
        onSelect={(strength) => save.mutate(withLiked(entry, strength))}
        onRemove={() => ask(REMOVE_CONFIRMATIONS.liked, () => save.mutate(withoutOpinion(entry)))}
      />
    )
  } else {
    const remove = sectionId === 'disliked' ? withoutOpinion : withoutPlacement
    actions = (
      <Button
        variant="default"
        size="sm"
        disabled={busy}
        onClick={() => ask(REMOVE_CONFIRMATIONS[sectionId], () => save.mutate(remove(entry)))}
      >
        {REMOVE_LABELS[sectionId]}
      </Button>
    )
  }

  return (
    <Paper withBorder p="md">
      <Stack gap="sm" h="100%">
        <Group gap="md" align="flex-start" wrap="nowrap">
          {/* Okładka jest tylko dodatkowym celem kliknięcia, dostępny link to nazwa obok. */}
          <Link to={perfumePath} tabIndex={-1} aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
            <PerfumeCover familyId={perfume.family.id} width={64} height={80} />
          </Link>
          <Stack gap={2} style={{ minWidth: 0 }}>
            <Text className="app-brand" lineClamp={1}>
              {perfume.brand.name}
            </Text>
            <Anchor component={Link} to={perfumePath} className="app-name" c="inherit" underline="hover" lineClamp={2}>
              {perfume.name}
            </Anchor>
          </Stack>
        </Group>
        <Group gap={6}>
          {statusBadge && (
            <Badge variant="outline" color={statusBadge.color} tt="none" fw={400}>
              {statusBadge.label}
            </Badge>
          )}
          {getPerfumeDetails(perfume).map((detail) => (
            <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
              {detail}
            </Badge>
          ))}
          {item.hasNote && (
            <Badge variant="light" tt="none" fw={400}>
              Notatka
            </Badge>
          )}
        </Group>
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 'var(--mantine-spacing-sm)',
            borderTop: '1px solid var(--mantine-color-default-border)',
          }}
        >
          {actions}
        </div>
      </Stack>
      <ConfirmModal {...modalProps} />
    </Paper>
  )
}

export default ShelfCard