import { SegmentedControl, Stack, Text } from '@mantine/core'
import { LEVEL_LABELS, LEVEL_OPTIONS, controlToLevel, levelToControl } from './noteRules.js'

function LevelField({ label, value, onChange }) {
  return (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      <SegmentedControl
        size="xs"
        w="fit-content"
        data={LEVEL_OPTIONS}
        value={levelToControl(value)}
        onChange={(next) => onChange(controlToLevel(next))}
      />
      <Text size="xs" c="dimmed">
        {value === null ? 'Bez oceny' : `${LEVEL_LABELS[value]} (${value}/5)`}
      </Text>
    </Stack>
  )
}

export default LevelField