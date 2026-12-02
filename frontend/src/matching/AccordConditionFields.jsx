import { useMemo } from 'react'
import { Group, MultiSelect, SegmentedControl, SimpleGrid, Stack, Text } from '@mantine/core'
import { filterOptions, toDictionaryOptions } from '../catalog/filters/options.js'
import { getDisplayName } from '../shared/perfume/names.js'

const MAX_CONDITIONS = 10

const STRENGTH_OPTIONS = [
  { value: 'dominant', label: 'Dominujący' },
  { value: 'clear', label: 'Wyraźny' },
  { value: 'background', label: 'W tle' },
]
const DEFAULT_STRENGTH = 'clear'

const FIELDS = [
  {
    key: 'include',
    opposite: 'exclude',
    label: 'Zawiera akordy',
    description: 'Zamienniki muszą mieć wszystkie wybrane akordy',
  },
  {
    key: 'exclude',
    opposite: 'include',
    label: 'Nie zawiera akordów',
    description: 'Zamienniki nie mogą mieć żadnego z wybranych akordów',
  },
]

// Warunki na akordy z siłą. value to { include: [{ accordId, strength }], exclude: [...] }.
function AccordConditionFields({ dictionary, value, onChange }) {
  const options = useMemo(() => toDictionaryOptions(dictionary.data ?? []), [dictionary.data])
  const namesById = useMemo(
    () => new Map((dictionary.data ?? []).map((item) => [item.id, getDisplayName(item).main])),
    [dictionary.data],
  )
  const hasSelection = value.include.length > 0 || value.exclude.length > 0

  function setIds(key, oppositeKey, values) {
    const ids = values.map(Number)
    const strengths = new Map(value[key].map((item) => [item.accordId, item.strength]))
    onChange({
      [key]: ids.map((id) => ({ accordId: id, strength: strengths.get(id) ?? DEFAULT_STRENGTH })),
      [oppositeKey]: value[oppositeKey].filter((item) => !ids.includes(item.accordId)),
    })
  }

  function setStrength(key, accordId, strength) {
    onChange({
      ...value,
      [key]: value[key].map((item) => (item.accordId === accordId ? { ...item, strength } : item)),
    })
  }

  return (
    <Stack gap="xs">
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        {FIELDS.map((field) => (
          <Stack key={field.key} gap={6}>
            <MultiSelect
              label={field.label}
              description={field.description}
              placeholder={dictionary.isPending ? 'Ładowanie...' : 'Wybierz akordy'}
              data={options}
              value={value[field.key].map((item) => String(item.accordId))}
              onChange={(values) => setIds(field.key, field.opposite, values)}
              searchable
              clearable
              hidePickedOptions
              maxValues={MAX_CONDITIONS}
              limit={50}
              filter={filterOptions}
              nothingFoundMessage="Nie znaleziono"
              disabled={dictionary.isPending || dictionary.isError}
              error={dictionary.isError ? 'Nie udało się wczytać listy' : undefined}
            />
            {value[field.key].map((item) => (
              <Group key={item.accordId} justify="space-between" wrap="nowrap" gap="xs">
                <Text size="sm" truncate>
                  {namesById.get(item.accordId)}
                </Text>
                <SegmentedControl
                  size="xs"
                  data={STRENGTH_OPTIONS}
                  value={item.strength}
                  onChange={(strength) => setStrength(field.key, item.accordId, strength)}
                />
              </Group>
            ))}
          </Stack>
        ))}
      </SimpleGrid>
      {hasSelection && (
        <Text size="xs" c="dimmed">
          Siła akordu: „Dominujący” to najsilniejszy akord perfum, „Wyraźny” to jeden z 3 najsilniejszych, „W tle” to jeden
          z 5 najsilniejszych. W polu „Nie zawiera akordów” działa to tak samo, np. „Wyraźny” wyklucza perfumy, w których
          akord jest w pierwszej trójce.
        </Text>
      )}
    </Stack>
  )
}

export default AccordConditionFields