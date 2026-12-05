import { Badge, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import AccordBadge from '../../shared/perfume/AccordBadge.jsx'
import { getPerfumeDetails } from '../../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../../shared/perfume/PerfumeCover.jsx'
import Rating from '../../shared/perfume/Rating.jsx'
import classes from './PerfumeResultRow.module.css'

function PerfumeResultRow({ perfume }) {
  return (
    <Paper component={Link} to={`/perfumes/${perfume.id}`} withBorder p="md" className={`${classes.row} app-lift`}>
      <Group wrap="nowrap" align="center" gap="md">
        <PerfumeCover familyId={perfume.family.id} />
        <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
          <Stack gap={0}>
            <Text className="app-brand">{perfume.brand.name}</Text>
            <Text className="app-name">{perfume.name}</Text>
          </Stack>
          <Group gap={6}>
            {getPerfumeDetails(perfume).map((detail) => (
              <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
                {detail}
              </Badge>
            ))}
          </Group>
          {perfume.accords.length > 0 && (
            <Group gap={6}>
              {perfume.accords.map((accord) => (
                <AccordBadge key={accord.id} accord={accord} />
              ))}
            </Group>
          )}
        </Stack>
        <Rating sourceRating={perfume.sourceRating} />
      </Group>
    </Paper>
  )
}

export default PerfumeResultRow