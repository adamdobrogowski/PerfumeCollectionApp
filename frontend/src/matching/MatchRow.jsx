import { Anchor, Badge, Button, Group, Paper, Stack, Text, Tooltip } from '@mantine/core'
import { Link } from 'react-router'
import { getPerfumeDetails } from '../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import classes from './MatchRow.module.css'
import { MATCH_LEVELS, getShelfBadges } from './matchTexts.js'

function MatchRow({ perfume, sourceId }) {
  const level = MATCH_LEVELS[perfume.level]
  const shelfBadges = getShelfBadges(perfume.shelf)

  return (
    <Paper withBorder p="md" className={`${classes.row} app-lift`}>
      <Group wrap="nowrap" align="flex-start" gap="md">
        <PerfumeCover familyId={perfume.family.id} width={64} height={80} />
        <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
          <Stack gap={2}>
            <Text className="app-brand" lineClamp={1}>
              {perfume.brand.name}
            </Text>
            <Anchor
              component={Link}
              to={`/perfumes/${perfume.perfumeId}`}
              c="inherit"
              underline="never"
              className={`${classes.cardLink} app-name`}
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
            {getPerfumeDetails(perfume).map((detail) => (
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