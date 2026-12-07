import { Button, Group, Stack, Text, Textarea } from '@mantine/core'
import { useForm } from '@mantine/form'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import LevelField from './LevelField.jsx'
import { NOTE_MAX_LENGTH, getNoteLength, getNoteProblem } from './noteRules.js'
import { useSaveNote } from './useSaveNote.js'

const DISCARD_CONFIRMATION = {
  title: 'Odrzucić zmiany?',
  message: 'Wprowadzone zmiany w notatce nie zostaną zapisane.',
  confirmLabel: 'Odrzuć',
}

function NoteForm({ perfumeId, initialNote, onClose }) {
  const save = useSaveNote(perfumeId)
  const { ask, modalProps } = useConfirmation()

  const form = useForm({
    initialValues: {
      body: initialNote?.body ?? '',
      longevity: initialNote?.longevity ?? null,
      projection: initialNote?.projection ?? null,
    },
    validate: { body: getNoteProblem },
  })

  const length = getNoteLength(form.values.body)

  function handleSubmit(values) {
    save.mutate(values, { onSuccess: onClose })
  }

  function handleCancel() {
    if (form.isDirty()) {
      ask(DISCARD_CONFIRMATION, onClose)
    } else {
      onClose()
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="md">
        <Textarea
          label="Treść notatki"
          autosize
          minRows={4}
          maxRows={12}
          {...form.getInputProps('body')}
        />
        <Text size="xs" c={length > NOTE_MAX_LENGTH ? 'red' : 'dimmed'} ta="right">
          {length} / {NOTE_MAX_LENGTH}
        </Text>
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
        <Group>
          <Button type="submit" loading={save.isPending}>
            Zapisz
          </Button>
          <Button variant="default" disabled={save.isPending} onClick={handleCancel}>
            Anuluj
          </Button>
        </Group>
      </Stack>
      <ConfirmModal {...modalProps} />
    </form>
  )
}

export default NoteForm