import { Anchor, Badge, Button, Group, Paper, Stack, Text, Tooltip } from '@mantine/core'
import { Link } from 'react-router'
import { GENDER_LABELS, capitalizeFirst } from '../shared/perfume/labels.js'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import classes from './MatchRow.module.css'
import { MATCH_LEVELS, getShelfBadges } from './matchTexts.js'

function MatchRow({ perfume, sourceId }) {
  const level = MATCH_LEVELS[perfume.level]
  const details = [
    GENDER_LABELS[perfume.gender] && capitalizeFirst(GENDER_LABELS[perfume.gender]),
    perfume.releaseYear,
    perfume.family.name,
  ].filter(Boolean)
  const shelfBadges = getShelfBadges(perfume.shelf)

  return (
    <Paper withBorder p="md" radius="md" className={classes.row}>
      <Group wrap="nowrap" align="center" gap="md">
        <PerfumeCover brandName={perfume.brand.name} familyId={perfume.family.id} />
        <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
          <Stack gap={0}>
            <Text size="xs" c="dimmed">
              {perfume.brand.name}
            </Text>
            <Anchor
              component={Link}
              to={`/perfumes/${perfume.perfumeId}`}
              fw={500}
              c="inherit"
              underline="never"
              className={classes.cardLink}
            >
              {perfume.name}
            </Anchor>
          </Stack>
          <Group gap={6} w="fit-content" className={classes.above}>
            <Tooltip label={level.description} openDelay={300} withArrow multiline w={240}>
              <Badge color={level.color} variant={level.variant ?? 'light'} tt="none">
                {level.label}
              </Badge>
            </Tooltip>
            {details.map((detail) => (
              <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
                {detail}
              </Badge>
            ))}
            {shelfBadges.map((badge) => (
              <Badge key={badge} variant="outline" color="gray" tt="none" fw={400}>
                {badge}
              </Badge>
            ))}
          </Group>
           <Button
            component={Link}
            to={`/perfumes/${sourceId}/compare/${perfume.perfumeId}`}
            variant="light"
            size="compact-sm"
            className={classes.above}
            style={{ alignSelf: 'flex-start' }}
          >
            Porównaj z oryginałem
          </Button>
        </Stack>
      </Group>
    </Paper>
  )
}

export default MatchRow