import { Button, Group, Modal, Radio, Stack, Text, Textarea } from '@mantine/core'
import { useForm } from '@mantine/form'
import { REPORT_DETAILS_MAX_LENGTH, REPORT_REASON_OPTIONS, getDetailsLength } from './reportRules.js'
import { useCreateReport } from './useCreateReport.js'

function ReportModal({ targetType, targetId, onClose }) {
  const create = useCreateReport()

  const form = useForm({
    initialValues: { reason: '', details: '' },
    validate: {
      reason: (value) => (value === '' ? 'Wybierz powód zgłoszenia.' : null),
      details: (value) =>
        getDetailsLength(value) > REPORT_DETAILS_MAX_LENGTH
          ? `Opis może mieć maksymalnie ${REPORT_DETAILS_MAX_LENGTH} znaków.`
          : null,
    },
  })

  const length = getDetailsLength(form.values.details)

  function handleSubmit(values) {
    create.mutate({ targetType, targetId, reason: values.reason, details: values.details }, { onSuccess: onClose })
  }

  function handleClose() {
    if (!create.isPending) {
      onClose()
    }
  }

  return (
    <Modal opened onClose={handleClose} title="Zgłoś treść" centered>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Radio.Group label="Powód zgłoszenia" withAsterisk {...form.getInputProps('reason')}>
            <Stack gap="xs" mt="xs">
              {REPORT_REASON_OPTIONS.map((option) => (
                <Radio key={option.value} value={option.value} label={option.label} />
              ))}
            </Stack>
          </Radio.Group>
          <Textarea
            label="Dodatkowy opis (opcjonalnie)"
            autosize
            minRows={3}
            maxRows={8}
            {...form.getInputProps('details')}
          />
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Text size="xs" c="dimmed">
              Zgłoszenie trafia do administratora. Autor treści nie dowie się, kto ją zgłosił.
            </Text>
            <Text
              size="xs"
              c={length > REPORT_DETAILS_MAX_LENGTH ? 'red' : 'dimmed'}
              ta="right"
              style={{ whiteSpace: 'nowrap' }}
            >
              {length} / {REPORT_DETAILS_MAX_LENGTH}
            </Text>
          </Group>
          <Group>
            <Button type="submit" loading={create.isPending}>
              Wyślij zgłoszenie
            </Button>
            <Button variant="default" disabled={create.isPending} onClick={handleClose}>
              Anuluj
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}

export default ReportModal