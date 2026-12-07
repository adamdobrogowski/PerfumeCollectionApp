import { useMemo } from 'react'
import { MultiSelect, SimpleGrid } from '@mantine/core'
import { filterOptions, toDictionaryOptions } from '../catalog/filters/options.js'

const MAX_CONDITIONS = 10

const FIELDS = [
  {
    key: 'include',
    opposite: 'exclude',
    label: 'Zawiera nuty',
    description: 'Zamienniki muszą mieć wszystkie wybrane nuty',
  },
  {
    key: 'exclude',
    opposite: 'include',
    label: 'Nie zawiera nut',
    description: 'Zamienniki nie mogą mieć żadnej z wybranych nut',
  },
]

function NoteConditionFields({ dictionary, value, onChange }) {
  const options = useMemo(() => toDictionaryOptions(dictionary.data ?? []), [dictionary.data])

  function setIds(key, oppositeKey, values) {
    const ids = values.map(Number)
    onChange({
      [key]: ids,
      [oppositeKey]: value[oppositeKey].filter((id) => !ids.includes(id)),
    })
  }

  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      {FIELDS.map((field) => (
        <MultiSelect
          key={field.key}
          label={field.label}
          description={field.description}
          placeholder={dictionary.isPending ? 'Ładowanie...' : 'Wybierz nuty'}
          data={options}
          value={value[field.key].map(String)}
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
      ))}
    </SimpleGrid>
  )
}

export default NoteConditionFields