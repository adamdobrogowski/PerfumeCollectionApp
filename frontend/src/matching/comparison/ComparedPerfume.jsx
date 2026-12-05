import { Anchor, Badge, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import AccordBars from '../../perfume/AccordBars.jsx'
import CardSection from '../../perfume/CardSection.jsx'
import NotesPyramid from '../../perfume/NotesPyramid.jsx'
import { GENDER_LABELS, capitalizeFirst } from '../../shared/perfume/labels.js'
import PerfumeCover from '../../shared/perfume/PerfumeCover.jsx'
import classes from './ComparedPerfume.module.css'

function ComparedPerfume({ role, perfume }) {
  const details = [
    GENDER_LABELS[perfume.gender] && capitalizeFirst(GENDER_LABELS[perfume.gender]),
    perfume.releaseYear,
    perfume.family.name,
    perfume.subfamily.name,
  ].filter(Boolean)

  return (
    <div className={classes.column}>
      <Paper withBorder radius="md" p="md">
        <Group wrap="nowrap" align="center" gap="md">
          <PerfumeCover brandName={perfume.brand.name} familyId={perfume.family.id} />
          <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
            <Text size="xs" c="dimmed" fw={500} tt="uppercase">
              {role}
            </Text>
            <Stack gap={0}>
              <Text size="xs" c="dimmed">
                {perfume.brand.name}
              </Text>
              <Anchor component={Link} to={`/perfumes/${perfume.id}`} fw={500} c="inherit" underline="hover">
                {perfume.name}
              </Anchor>
            </Stack>
            <Group gap={6}>
              {details.map((detail) => (
                <Badge key={detail} variant="light" color="gray" tt="none" fw={400}>
                  {detail}
                </Badge>
              ))}
            </Group>
          </Stack>
        </Group>
      </Paper>
      <CardSection title="Piramida nut">
        <NotesPyramid notes={perfume.notes} />
      </CardSection>
      <CardSection title="Akordy" hint="Od najbardziej wyczuwalnego.">
        <AccordBars accords={perfume.accords} />
      </CardSection>
     </div>
  )
}

export default ComparedPerfume