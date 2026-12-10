import { useState } from 'react'
import { Button, Group, Image, Modal, SimpleGrid, Stack, Text, UnstyledButton } from '@mantine/core'

function PostImageGallery({ images }) {
  const [activeIndex, setActiveIndex] = useState(null)

  if (!images || images.length === 0) {
    return null
  }

  const activeImage = activeIndex !== null ? images[activeIndex] : null
  const cols = images.length === 1 ? 1 : 2
  const thumbHeight = images.length === 1 ? 320 : 190

  function showPrev() {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + images.length) % images.length))
  }

  function showNext() {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % images.length))
  }

  return (
    <>
      <SimpleGrid cols={cols} spacing="xs">
        {images.map((image, index) => (
          <UnstyledButton
            key={image.id}
            aria-label={`Powiększ zdjęcie ${index + 1} z ${images.length}`}
            onClick={() => setActiveIndex(index)}
            style={{ display: 'block', width: '100%' }}
          >
            <Image
              src={image.url}
              alt={`Zdjęcie ${index + 1} w poście`}
              h={thumbHeight}
              radius="sm"
              fit="cover"
              loading="lazy"
            />
          </UnstyledButton>
        ))}
      </SimpleGrid>

      <Modal
        opened={activeImage !== null}
        onClose={() => setActiveIndex(null)}
        title={
          activeIndex !== null ? `Zdjęcie ${activeIndex + 1} z ${images.length}` : 'Podgląd zdjęcia'
        }
        size="xl"
        centered
      >
        {activeImage && (
          <Stack gap="sm">
            <Image
              src={activeImage.url}
              alt={`Powiększone zdjęcie ${activeIndex + 1}`}
              mah="75vh"
              fit="contain"
              radius="sm"
            />
            {images.length > 1 && (
              <Group justify="space-between" align="center">
                <Button size="xs" variant="default" onClick={showPrev}>
                  ← Poprzednie
                </Button>
                <Text size="xs" c="dimmed">
                  {activeIndex + 1} / {images.length}
                </Text>
                <Button size="xs" variant="default" onClick={showNext}>
                  Następne →
                </Button>
              </Group>
            )}
          </Stack>
        )}
      </Modal>
    </>
  )
}

export default PostImageGallery