import { Badge, Button, Group, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import { getPerfumeDetails } from '../shared/perfume/perfumeDetails.js'
import classes from './DiscoverHero.module.css'

function DiscoverHero({ section, perfume, onSurprise }) {
  return (
    <section className={classes.hero} aria-label="Najlepsza propozycja">
      <Stack gap="md" align="flex-start">
        <Badge variant="light" size="lg" tt="none">
          Najlepsza propozycja{section.clusterName ? ` · ${section.clusterName}` : ''}
        </Badge>
        <div>
          <Text className={classes.brand}>{perfume.brand.name}</Text>
          <Title order={2} className={classes.name}>
            {perfume.name}
          </Title>
          <Text c="dimmed" size="sm" mt={6}>
            {getPerfumeDetails(perfume).join(' · ')}
          </Text>
        </div>
        <Group gap="sm">
          <Button component={Link} to={`/perfumes/${perfume.perfumeId}`}>
            Zobacz kartę zapachu
          </Button>
          <Button variant="default" onClick={onSurprise}>
            Zaskocz mnie
          </Button>
        </Group>
      </Stack>
      <PerfumeCover familyId={perfume.family.id} width={140} height={178} />
    </section>
  )
}

export default DiscoverHero