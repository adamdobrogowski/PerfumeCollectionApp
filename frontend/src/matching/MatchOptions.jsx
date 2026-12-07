import { useMemo, useState } from 'react'
import { Button, Chip, Collapse, Group, Input, MultiSelect, Paper, Stack, Switch } from '@mantine/core'
import { useAccords, useBrands, useNotes } from '../catalog/filters/useDictionaries.js'
import { GENDER_LABELS, capitalizeFirst } from '../shared/perfume/labels.js'
import AccordConditionFields from './AccordConditionFields.jsx'
import { countActiveFilters } from './matchRequest.js'
import NoteConditionFields from './NoteConditionFields.jsx'

const GENDER_OPTIONS = Object.entries(GENDER_LABELS).map(([value, label]) => ({
  value,
  label: capitalizeFirst(label),
}))

const MAX_BRANDS = 20

function MatchOptions({ options, onChange, sourceBrandId }) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const brands = useBrands()
  const notes = useNotes(filtersOpen)
  const accords = useAccords(filtersOpen)
  const activeCount = countActiveFilters(options)
  const sourceKnown = sourceBrandId !== undefined
  const sourceBrandSelected = sourceKnown && options.brandIds.includes(sourceBrandId)

  const brandOptions = useMemo(
    () =>
      (brands.data ?? []).map((brand) => ({
        value: String(brand.id),
        label: brand.name,
        disabled: options.excludeSameBrand && brand.id === sourceBrandId,
      })),
    [brands.data, options.excludeSameBrand, sourceBrandId],
  )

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
          description={
            sourceBrandSelected
              ? 'Niedostępne, gdy marka oryginału jest wybrana w filtrze marek.'
              : 'Pomija perfumy tej samej marki, np. flankery i inne wersje.'
          }
          checked={options.excludeSameBrand}
          disabled={!sourceKnown || sourceBrandSelected}
          onChange={(event) => onChange({ ...options, excludeSameBrand: event.currentTarget.checked })}
        />

        <Button
          variant="subtle"
          size="compact-sm"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((value) => !value)}
          ml={-8}
          style={{ alignSelf: 'flex-start' }}
        >
          {`Więcej filtrów${activeCount > 0 ? ` (${activeCount})` : ''} ${filtersOpen ? '▴' : '▾'}`}
        </Button>

        <Collapse expanded={filtersOpen}>
          <Stack gap="md">
            <Input.Wrapper label="Płeć" description="Brak zaznaczenia oznacza wszystkie">
              <Chip.Group multiple value={options.genders} onChange={(values) => onChange({ ...options, genders: values })}>
                <Group gap="xs" mt={4}>
                  {GENDER_OPTIONS.map((option) => (
                    <Chip key={option.value} value={option.value}>
                      {option.label}
                    </Chip>
                  ))}
                </Group>
              </Chip.Group>
            </Input.Wrapper>
            <MultiSelect
              label="Tylko wybrane marki"
              placeholder={options.brandIds.length === 0 ? 'Wszystkie marki' : undefined}
              data={brandOptions}
              value={options.brandIds.map(String)}
              onChange={(values) => onChange({ ...options, brandIds: values.map(Number) })}
              searchable
              clearable
              limit={50}
              maxValues={MAX_BRANDS}
              nothingFoundMessage="Nie znaleziono marki"
              disabled={!sourceKnown || brands.isPending || brands.isError}
              error={brands.isError ? 'Nie udało się wczytać listy marek' : undefined}
            />
            <NoteConditionFields
              dictionary={notes}
              value={options.notes}
              onChange={(next) => onChange({ ...options, notes: { ...options.notes, ...next } })}
            />
            <AccordConditionFields
              dictionary={accords}
              value={options.accords}
              onChange={(next) => onChange({ ...options, accords: { ...options.accords, ...next } })}
            />
            {activeCount > 0 && (
              <Button
                variant="subtle"
                size="xs"
                onClick={() =>
                  onChange({
                    ...options,
                    genders: [],
                    brandIds: [],
                    notes: { include: [], exclude: [] },
                    accords: { include: [], exclude: [] },
                  })
                }
                style={{ alignSelf: 'flex-start' }}
              >
                Wyczyść filtry
              </Button>
            )}
          </Stack>
        </Collapse>
      </Stack>
    </Paper>
  )
}

export default MatchOptions