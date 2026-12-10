import { useRef } from 'react'
import { Box, Button, CloseButton, FileButton, Group, Image, SimpleGrid, Stack, Text } from '@mantine/core'
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGES_PER_POST,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGE_SIZE_MB,
} from './feedLabels.js'

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku.'))
    reader.readAsDataURL(file)
  })
}

function PostImagePicker({ items, error = null, disabled = false, onAddItems, onRemove, onError }) {
  const resetRef = useRef(null)
  const remaining = MAX_IMAGES_PER_POST - items.length

  async function handleSelect(files) {
    resetRef.current?.()
    if (!files || files.length === 0) {
      return
    }

    if (files.length > remaining) {
      onError?.(`Możesz dodać maksymalnie ${MAX_IMAGES_PER_POST} zdjęcia do jednego posta.`)
      return
    }

    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        onError?.('Dozwolone są wyłącznie zdjęcia w formacie JPEG, PNG lub WebP.')
        return
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        onError?.(`Każde zdjęcie może mieć maksymalnie ${MAX_IMAGE_SIZE_MB} MB.`)
        return
      }
    }

    try {
      const prepared = await Promise.all(
        files.map(async (file) => ({
          key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
          file,
          previewUrl: await readFileAsDataUrl(file),
        })),
      )
      onError?.(undefined)
      onAddItems(prepared)
    } catch {
      onError?.('Nie udało się przygotować podglądu zdjęcia.')
    }
  }

  return (
    <Stack gap="xs">
      <Group justify="space-between" align="center" gap="xs">
        <Text size="sm" fw={500}>
          Zdjęcia ({items.length}/{MAX_IMAGES_PER_POST})
        </Text>
        <Text size="xs" c="dimmed">
          JPEG, PNG lub WebP · maks. {MAX_IMAGE_SIZE_MB} MB
        </Text>
      </Group>

      {items.length > 0 && (
        <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="xs">
          {items.map((item) => (
            <Box key={item.key} pos="relative">
              <Image
                src={item.previewUrl}
                alt={item.file.name}
                h={110}
                radius="sm"
                fit="cover"
              />
              <CloseButton
                size="sm"
                variant="filled"
                aria-label={`Usuń zdjęcie ${item.file.name}`}
                disabled={disabled}
                onClick={() => onRemove(item.key)}
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  backgroundColor: 'rgba(0, 0, 0, 0.65)',
                  color: '#fff',
                }}
              />
            </Box>
          ))}
        </SimpleGrid>
      )}

      {remaining > 0 && (
        <Group>
          <FileButton
            resetRef={resetRef}
            onChange={handleSelect}
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            multiple
            disabled={disabled}
          >
            {(props) => (
              <Button {...props} variant="default" size="xs">
                Dodaj zdjęcia
              </Button>
            )}
          </FileButton>
        </Group>
      )}

      {error && (
        <Text size="xs" c="red">
          {error}
        </Text>
      )}
    </Stack>
  )
}

export default PostImagePicker