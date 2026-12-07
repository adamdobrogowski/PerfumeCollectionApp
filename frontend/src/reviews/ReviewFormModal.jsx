import { Alert, Button, Group, Input, Modal, SegmentedControl, Stack, Text, Textarea } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useMediaQuery } from '@mantine/hooks'
import LevelField from '../notes/LevelField.jsx'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import { RATING_OPTIONS, REVIEW_MAX_LENGTH, getReviewLength, getReviewProblem } from './reviewRules.js'
import { useSaveReview } from './useSaveReview.js'

const DISCARD_CONFIRMATION = {
  title: 'Odrzucić zmiany?',
  message: 'Wprowadzone zmiany w recenzji nie zostaną zapisane.',
  confirmLabel: 'Odrzuć',
}

function ReviewFormModal({ perfumeId, initialValues, isEdit, fromNote, onClose }) {
  const save = useSaveReview(perfumeId)
  const { ask, modalProps } = useConfirmation()
  const isMobile = useMediaQuery('(max-width: 48em)')

  const form = useForm({
    initialValues,
    validate: {
      rating: (value) => (value === null ? 'Wybierz ocenę.' : null),
      body: getReviewProblem,
    },
  })

  const length = getReviewLength(form.values.body)

  function handleSubmit(values) {
    save.mutate(values, { onSuccess: onClose })
  }

  function handleClose() {
    if (save.isPending) {
      return
    }
    if (form.isDirty()) {
      ask(DISCARD_CONFIRMATION, onClose)
    } else {
      onClose()
    }
  }

  return (
    <Modal
      opened
      onClose={handleClose}
      title={isEdit ? 'Edytuj recenzję' : 'Napisz recenzję'}
      size="lg"
      centered
      fullScreen={isMobile}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          {fromNote && (
            <Alert color="gray" variant="light">
              {isEdit
                ? 'Treść, trwałość i projekcja pochodzą z Twojej notatki. Zapisanie zastąpi dotychczasową treść recenzji. Ocenę możesz zmienić.'
                : 'Treść, trwałość i projekcja pochodzą z Twojej notatki. Uzupełnij ocenę i opublikuj.'}
            </Alert>
          )}
          <Input.Wrapper label="Ocena" withAsterisk error={form.errors.rating}>
            <Stack gap={4} mt={4}>
              <SegmentedControl
                aria-label="Ocena od 1 do 5"
                size="xs"
                w="fit-content"
                data={RATING_OPTIONS}
                value={form.values.rating === null ? '' : String(form.values.rating)}
                onChange={(next) => form.setFieldValue('rating', Number(next))}
              />
              <Text size="xs" c="dimmed">
                {form.values.rating === null ? 'Wybierz od 1 do 5' : `${form.values.rating}/5`}
              </Text>
            </Stack>
          </Input.Wrapper>
          <Group align="flex-start" gap="xl">
            <LevelField
              label="Trwałość"
              value={form.values.longevity}
              onChange={(level) => form.setFieldValue('longevity', level)}
            />
            <LevelField
              label="Projekcja"
              value={form.values.projection}
              onChange={(level) => form.setFieldValue('projection', level)}
            />
          </Group>
          <Textarea
            label="Treść recenzji"
            withAsterisk
            autosize
            minRows={5}
            maxRows={14}
            {...form.getInputProps('body')}
          />
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Text size="xs" c="dimmed">
              Recenzja jest publiczna i widoczna dla wszystkich użytkowników.
            </Text>
            <Text size="xs" c={length > REVIEW_MAX_LENGTH ? 'red' : 'dimmed'} ta="right" style={{ whiteSpace: 'nowrap' }}>
              {length} / {REVIEW_MAX_LENGTH}
            </Text>
          </Group>
          <Group>
            <Button type="submit" loading={save.isPending}>
              {isEdit ? 'Zapisz zmiany' : 'Opublikuj'}
            </Button>
            <Button variant="default" disabled={save.isPending} onClick={handleClose}>
              Anuluj
            </Button>
          </Group>
        </Stack>
      </form>
      <ConfirmModal {...modalProps} />
    </Modal>
  )
}

export default ReviewFormModal