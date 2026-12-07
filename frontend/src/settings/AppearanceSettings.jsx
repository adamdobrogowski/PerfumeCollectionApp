import { SegmentedControl, Stack, Text, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import { useId } from 'react'
import { FONT_SCALES, useFontScale } from '../shared/useFontScale.js'

const THEME_OPTIONS = [
  { value: 'light', label: 'Jasny' },
  { value: 'dark', label: 'Ciemny' },
]

function AppearanceSettings() {
  const fontLabelId = useId()
  const themeLabelId = useId()
  const [fontScale, setFontScale] = useFontScale()
  const { setColorScheme } = useMantineColorScheme()
  const colorScheme = useComputedColorScheme('light')

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Text id={fontLabelId} size="sm" fw={500}>
          Rozmiar tekstu
        </Text>
        <SegmentedControl
          fullWidth
          aria-labelledby={fontLabelId}
          data={FONT_SCALES}
          value={fontScale}
          onChange={setFontScale}
        />
      </Stack>
      <Stack gap={4}>
        <Text id={themeLabelId} size="sm" fw={500}>
          Motyw kolorystyczny
        </Text>
        <SegmentedControl
          fullWidth
          aria-labelledby={themeLabelId}
          data={THEME_OPTIONS}
          value={colorScheme}
          onChange={setColorScheme}
        />
      </Stack>
    </Stack>
  )
}

export default AppearanceSettings