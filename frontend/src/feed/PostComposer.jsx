import { useState } from 'react'
import { Button, Group, Paper, SegmentedControl, Stack, Text, Textarea } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { ApiError } from '../api/client.js'
import {
  CREATABLE_KIND_OPTIONS,
  MAX_IMAGES_PER_POST,
  MAX_PERFUMES_PER_POST,
  POST_BODY_MAX_LENGTH,
} from './feedLabels.js'
import PostImagePicker from './PostImagePicker.jsx'
import PostPerfumeSelector from './PostPerfumeSelector.jsx'
import { useCreatePost } from './usePostMutations.js'

const BODY_PLACEHOLDERS = {
  sotd: 'Co dzisiaj nosisz? Jak wypada trwałość i projekcja?',
  legitcheck: 'Opisz źródło zakupu, kod batch i elementy, które budzą wątpliwości…',
  free: 'Podziel się opinią, pytaniem albo zapachowym odkryciem…',
}

function PostComposer() {
  const [kind, setKind] = useState('sotd')
  const [body, setBody] = useState('')
  const [selectedPerfumes, setSelectedPerfumes] = useState([])
  const [selectedImages, setSelectedImages] = useState([])
  const [fieldErrors, setFieldErrors] = useState({})
  const createMutation = useCreatePost()

  function handleKindChange(nextKind) {
    setKind(nextKind)
    setFieldErrors((prev) => ({ ...prev, kind: undefined, perfumeIds: undefined }))
  }

  function handleAddPerfume(perfume) {
    setSelectedPerfumes((prev) => {
      if (prev.length >= MAX_PERFUMES_PER_POST || prev.some((item) => item.id === perfume.id)) {
        return prev
      }
      return [...prev, perfume]
    })
    setFieldErrors((prev) => ({ ...prev, perfumeIds: undefined }))
  }

  function handleRemovePerfume(perfumeId) {
    setSelectedPerfumes((prev) => prev.filter((item) => item.id !== perfumeId))
  }

  function handleAddImages(nextItems) {
    setSelectedImages((prev) => [...prev, ...nextItems].slice(0, MAX_IMAGES_PER_POST))
  }

  function handleRemoveImage(key) {
    setSelectedImages((prev) => prev.filter((item) => item.key !== key))
    setFieldErrors((prev) => ({ ...prev, images: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const trimmedBody = body.trim()
    const nextErrors = {}
    if (trimmedBody.length === 0) {
      nextErrors.body = 'Treść posta nie może być pusta.'
    } else if (Array.from(trimmedBody).length > POST_BODY_MAX_LENGTH) {
      nextErrors.body = `Treść posta może mieć maksymalnie ${POST_BODY_MAX_LENGTH} znaków.`
    }
    if (kind === 'sotd' && selectedPerfumes.length === 0) {
      nextErrors.perfumeIds = 'Post typu SOTD wymaga oznaczenia co najmniej jednych perfum.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }

    setFieldErrors({})
    try {
      await createMutation.mutateAsync({
        kind,
        body: trimmedBody,
        perfumeIds: selectedPerfumes.map((item) => item.id),
        images: selectedImages.map((item) => item.file),
      })
      setBody('')
      setSelectedPerfumes([])
      setSelectedImages([])
      notifications.show({ color: 'teal', message: 'Post został opublikowany.' })
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        setFieldErrors(error.fields)
      }
    }
  }

  const charCount = Array.from(body.trim()).length

  return (
    <Paper withBorder p="md" radius="md">
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Group justify="space-between" align="center" gap="sm">
            <Text fw={600}>Nowy wpis</Text>
            <SegmentedControl
              aria-label="Rodzaj posta"
              size="xs"
              value={kind}
              onChange={handleKindChange}
              data={CREATABLE_KIND_OPTIONS}
            />
          </Group>

          <Textarea
            aria-label="Treść posta"
            placeholder={BODY_PLACEHOLDERS[kind]}
            autosize
            minRows={3}
            maxRows={10}
            maxLength={POST_BODY_MAX_LENGTH}
            value={body}
            onChange={(event) => {
              setBody(event.currentTarget.value)
              if (fieldErrors.body) {
                setFieldErrors((prev) => ({ ...prev, body: undefined }))
              }
            }}
            error={fieldErrors.body}
          />

          <PostPerfumeSelector
            selected={selectedPerfumes}
            required={kind === 'sotd'}
            error={fieldErrors.perfumeIds}
            onAdd={handleAddPerfume}
            onRemove={handleRemovePerfume}
          />

          <PostImagePicker
            items={selectedImages}
            error={fieldErrors.images}
            disabled={createMutation.isPending}
            onAddItems={handleAddImages}
            onRemove={handleRemoveImage}
            onError={(message) => setFieldErrors((prev) => ({ ...prev, images: message }))}
          />

          <Group justify="space-between" align="center">
            <Text size="xs" c={charCount > POST_BODY_MAX_LENGTH ? 'red' : 'dimmed'}>
              {charCount}/{POST_BODY_MAX_LENGTH} znaków
            </Text>
            <Button type="submit" loading={createMutation.isPending}>
              Opublikuj
            </Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  )
}

export default PostComposer