import { Box, Group, Stack, Text, Tooltip } from '@mantine/core'
import { Link } from 'react-router'
import { getFamilyColors } from '../shared/perfume/familyColors.js'
import classes from './FamilyBars.module.css'
import StatBar from './StatBar.jsx'

function formatShare(share) {
  return `${Math.round(share * 100)}%`
}

function getHeadline(families) {
  const leaders = families.filter((family) => family.perfumeCount === families[0].perfumeCount)
  if (leaders.length === 1) {
    return `Najwięcej masz perfum z rodziny „${leaders[0].name}” (${formatShare(leaders[0].share)}).`
  }
  const names = leaders.map((family) => `„${family.name}”`).join(', ')
  return `Najwięcej, po ${formatShare(leaders[0].share)}, masz perfum z rodzin: ${names}.`
}

function FamilyBars({ families, collectionTotal }) {
  if (collectionTotal === 0 || families.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        Dodaj perfumy do kolekcji, a pokażemy, jakie rodziny zapachowe w niej przeważają.
      </Text>
    )
  }

  const maxShare = families[0].share

  return (
    <Stack gap="sm">
      <Text size="sm">{getHeadline(families)}</Text>
      <Stack gap={2}>
        {families.map((family) => (
          <Tooltip
            key={family.id}
            label={`Pokaż w katalogu perfumy z rodziny „${family.name}”`}
            openDelay={300}
            position="top-start"
            withArrow
          >
            <Box component={Link} to={`/catalog?family=${family.id}`} className={classes.row}>
              <Group justify="space-between" wrap="nowrap" gap="xs">
                <Text size="sm" truncate>
                  {family.name}
                </Text>
                <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
                  {family.perfumeCount} · {formatShare(family.share)}
                </Text>
              </Group>
              <StatBar value={family.share / maxShare} color={getFamilyColors(family.id).background} />
            </Box>
          </Tooltip>
        ))}
      </Stack>
    </Stack>
  )
}

export default FamilyBars