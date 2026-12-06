import { Badge, Button, Group, Paper, Stack, Text } from '@mantine/core'
import AccordBadge from '../shared/perfume/AccordBadge.jsx'
import { getPerfumeDetails } from '../shared/perfume/perfumeDetails.js'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'

function PickerRow({ perfume, isSelected, disabled = false, onAdd }) {
  return (
    <Paper withBorder p="md">
      <Group wrap="nowrap" align="center" gap="md">
        <PerfumeCover familyId={perfume.family.id} width={64} height={80} />
        <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
          <Stack gap={2}>
            <Text className="app-brand" lineClamp={1}>
              {perfume.brand.name}
            </Text>
            <Text className="app-name" lineClamp={2}>
              {perfume.name}
            </Text>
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
        <Button variant={isSelected ? 'default' : 'light'} disabled={isSelected || disabled} onClick={onAdd}>
          {isSelected ? 'Dodano ✓' : 'Dodaj'}
        </Button>
      </Group>
    </Paper>
  )
}

export default PickerRow