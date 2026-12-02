import { Paper, Stack, Switch } from '@mantine/core'

function MatchOptions({ options, onChange }) {
  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Switch
          label="Ukryj to, co już znam"
          description="Pomija perfumy z Twojej półki: Lubiane, Nielubiane, kolekcję i listę życzeń."
          checked={options.hideKnown}
          onChange={(event) => onChange({ ...options, hideKnown: event.currentTarget.checked })}
        />
        <Switch
          label="Wyklucz markę oryginału"
          description="Pomija perfumy tej samej marki, np. flankery i inne wersje."
          checked={options.excludeSameBrand}
          onChange={(event) => onChange({ ...options, excludeSameBrand: event.currentTarget.checked })}
        />
      </Stack>
    </Paper>
  )
}

export default MatchOptions