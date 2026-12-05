import { Badge, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import AccordBadge from '../../shared/perfume/AccordBadge.jsx'
import { getPerfumeDetails } from '../../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../../shared/perfume/PerfumeCover.jsx'
import Rating from '../../shared/perfume/Rating.jsx'
import classes from './PerfumeResultCard.module.css'

const MAX_CARD_ACCORDS = 4

function PerfumeResultCard({ perfume }) {
  const accords = perfume.accords.slice(0, MAX_CARD_ACCORDS)

  return (
    <Paper component={Link} to={`/perfumes/${perfume.id}`} withBorder p="md" className={`${classes.card} app-lift`}>
      <Stack gap="sm" h="100%">
        <Group gap="md" align="flex-start" wrap="nowrap">
          <PerfumeCover familyId={perfume.family.id} width={64} height={80} />
          <Stack gap={2} style={{ minWidth: 0 }}>
            <Text className="app-brand" lineClamp={1}>
              {perfume.brand.name}
            </Text>
            <Text className="app-name" lineClamp={2}>
              {perfume.name}
            </Text>
          </Stack>
        </Group>
        <Group gap={6}>
          {getPerfumeDetails(perfume).map((detail) => (
            <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
              {detail}
            </Badge>
          ))}
        </Group>
        {accords.length > 0 && (
          <Group gap={6}>
            {accords.map((accord) => (
              <AccordBadge key={accord.id} accord={accord} />
            ))}
          </Group>
        )}
        <div className={classes.footer}>
          <Rating sourceRating={perfume.sourceRating} align="flex-start" />
        </div>
      </Stack>
    </Paper>
  )
}

export default PerfumeResultCard