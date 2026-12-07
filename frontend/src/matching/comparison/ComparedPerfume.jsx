import { Anchor, Badge, Group, Paper, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import AccordBars from '../../perfume/AccordBars.jsx'
import CardSection from '../../perfume/CardSection.jsx'
import NotesPyramid from '../../perfume/NotesPyramid.jsx'
import { GENDER_LABELS, capitalizeFirst } from '../../shared/perfume/labels.js'
import PerfumeCover from '../../shared/perfume/PerfumeCover.jsx'
import classes from './ComparedPerfume.module.css'

function ComparedPerfume({ role, accent = false, perfume }) {
  const details = [
    GENDER_LABELS[perfume.gender] && capitalizeFirst(GENDER_LABELS[perfume.gender]),
    perfume.releaseYear,
    perfume.family.name,
    perfume.subfamily.name,
  ].filter(Boolean)

  return (
    <div className={classes.column}>
      <Paper withBorder p="lg">
        <Group wrap="nowrap" align="flex-start" gap="md">
          <PerfumeCover familyId={perfume.family.id} width={72} height={90} />
          <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
            <Badge
              variant="light"
              color={accent ? 'bronze' : 'gray'}
              tt="none"
              fw={600}
              style={{ alignSelf: 'flex-start' }}
            >
              {role}
            </Badge>
            <Stack gap={2}>
              <Text className="app-brand" lineClamp={1}>
                {perfume.brand.name}
              </Text>
              <Anchor
                component={Link}
                to={`/perfumes/${perfume.id}`}
                className="app-name"
                c="inherit"
                underline="hover"
                fz="1.3rem"
              >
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