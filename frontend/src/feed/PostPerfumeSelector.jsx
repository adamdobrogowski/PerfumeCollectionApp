import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  CloseButton,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import {
  MAX_PHRASE_LENGTH,
  PHRASE_HINTS,
  getPhraseProblem,
  getSearchPhrase,
  normalizePhrase,
} from '../catalog/results/phrase.js'
import AppIcon from '../layout/icons.jsx'
import { useOnboardingSearch } from '../onboarding/useOnboardingSearch.js'
import { MAX_PERFUMES_PER_POST } from './feedLabels.js'

function getBrandName(perfume) {
  return perfume.brand?.name ?? perfume.brandName ?? ''
}

function PerfumeSearchResults({ phrase, excludeIds, disabled, onSelect }) {
  const { data, isPending, isError, error } = useOnboardingSearch({
    phrase,
    excludeIds,
    limit: 6,
  })

  if (isError) {
    return (
      <Alert color="red" py="xs">
        <Text size="xs">{error.message}</Text>
      </Alert>
    )
  }

  if (isPending) {
    return (
      <Group gap="xs" py="xs">
        <Loader size="xs" />
        <Text size="xs" c="dimmed">
          Szukam perfum…
        </Text>
      </Group>
    )
  }

  if (data.items.length === 0) {
    return (
      <Text size="xs" c="dimmed" py={4}>
        Brak perfum pasujących do wpisanej frazy.
      </Text>
    )
  }

  return (
    <Paper withBorder p="xs">
      <Stack gap={6}>
        {data.items.map((perfume) => {
          const brandName = getBrandName(perfume)
          return (
            <Group key={perfume.id} justify="space-between" wrap="nowrap" gap="xs">
              <Text size="sm" truncate="end">
                {brandName ? `${brandName} — ${perfume.name}` : perfume.name}
              </Text>
              <Button
                size="compact-xs"
                variant="light"
                disabled={disabled}
                onClick={() =>
                  onSelect({
                    id: perfume.id,
                    name: perfume.name,
                    brandName,
                  })
                }
              >
                Dodaj
              </Button>
            </Group>
          )
        })}
      </Stack>
    </Paper>
  )
}

function PostPerfumeSelector({ selected, required = false, error = null, onAdd, onRemove }) {
  const [text, setText] = useState('')
  const [debouncedText] = useDebouncedValue(text, 350)

  const phrase = getSearchPhrase(debouncedText)
  const phraseProblem = getPhraseProblem(normalizePhrase(text))
  const limitReached = selected.length >= MAX_PERFUMES_PER_POST
  const selectedIds = selected.map((item) => item.id)

  function handleSelect(perfume) {
    onAdd(perfume)
    setText('')
  }

  return (
    <Stack gap="xs">
      <Group justify="space-between" gap="xs">
        <Text size="sm" fw={500}>
          Oznaczone perfumy ({selected.length}/{MAX_PERFUMES_PER_POST})
          {required ? ' *' : ''}
        </Text>
        <Text size="xs" c="dimmed">
          {required ? 'SOTD wymaga co najmniej jednego flakonu' : 'Opcjonalnie'}
        </Text>
      </Group>

      {selected.length > 0 && (
        <Group gap={6}>
          {selected.map((perfume) => (
            <Badge
              key={perfume.id}
              variant="light"
              size="md"
              tt="none"
              fw={500}
              rightSection={
                <CloseButton
                  size="xs"
                  aria-label={`Usuń ${perfume.name}`}
                  onClick={() => onRemove(perfume.id)}
                />
              }
            >
              {perfume.brandName ? `${perfume.brandName} — ${perfume.name}` : perfume.name}
            </Badge>
          ))}
        </Group>
      )}

      {!limitReached && (
        <Stack gap={4}>
          <TextInput
            placeholder="Wpisz markę lub nazwę perfum, aby je oznaczyć"
            aria-label="Wyszukaj perfumy do oznaczenia"
            leftSection={<AppIcon name="search" size={16} />}
            rightSection={
              text !== '' ? (
                <CloseButton aria-label="Wyczyść wyszukiwanie perfum" onClick={() => setText('')} />
              ) : null
            }
            rightSectionPointerEvents="all"
            maxLength={MAX_PHRASE_LENGTH}
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            error={error}
          />
          {phraseProblem && (
            <Text size="xs" c="dimmed">
              {PHRASE_HINTS[phraseProblem]}
            </Text>
          )}
        </Stack>
      )}

      {limitReached && error && (
        <Text size="xs" c="red">
          {error}
        </Text>
      )}

      {!limitReached && phrase && (
        <PerfumeSearchResults
          phrase={phrase}
          excludeIds={selectedIds}
          disabled={limitReached}
          onSelect={handleSelect}
        />
      )}
    </Stack>
  )
}

export default PostPerfumeSelector