import { Badge, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import { getPerfumeDetails } from '../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import classes from './DiscoverCard.module.css'

function DiscoverCard({ perfume }) {
  return (
    <Paper component={Link} to={`/perfumes/${perfume.perfumeId}`} withBorder p="md" className={`${classes.card} app-lift`}>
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
      <Group gap={6} mt="sm">
        {getPerfumeDetails(perfume).map((detail) => (
          <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
            {detail}
          </Badge>
        ))}
      </Group>
    </Paper>
  )
}

export default DiscoverCard