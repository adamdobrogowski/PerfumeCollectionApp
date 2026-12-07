import { Alert, Button, Group, Modal, PasswordInput, Stack, Text } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useDisclosure } from '@mantine/hooks'
import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteAccount } from '../api/auth.js'
import { CURRENT_USER_KEY } from '../auth/useCurrentUser.js'

// Błędne hasło (403) i brak hasła (400) pokazujemy przy polu, a pozostałe błędy w komunikacie nad nim.
function isPasswordError(error) {
  return error.status === 400 || error.status === 403
}

function DeleteAccountSection() {
  const queryClient = useQueryClient()
  const [opened, { open, close }] = useDisclosure(false)

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { password: '' },
    validate: { password: (value) => (value.length > 0 ? null : 'Podaj hasło.') },
  })

  const deleteMutation = useMutation({
    mutationFn: ({ password }) => deleteAccount(password),
    onSuccess: () => {
      notifications.show({ color: 'green', title: 'Konto zostało usunięte', message: 'Twoje dane zostały usunięte.' })
      queryClient.setQueryData(CURRENT_USER_KEY, null)
    },
    onError: (error) => {
      if (isPasswordError(error)) {
        form.setFieldError('password', error.message)
      }
    },
  })

  const error = deleteMutation.error

  function handleClose() {
    if (deleteMutation.isPending) {
      return
    }
    form.reset()
    deleteMutation.reset()
    close()
  }

  return (
    <>
      <Stack gap="md">
        <Text size="sm">
          Razem z kontem zostaną na stałe usunięte: półka, notatki, recenzje, posty, komentarze, głosy i obserwowania.
        </Text>
        <Button color="red" variant="outline" w="fit-content" onClick={open}>
          Usuń konto
        </Button>
      </Stack>

      <Modal opened={opened} onClose={handleClose} title="Usunięcie konta" centered>
        <form onSubmit={form.onSubmit((values) => deleteMutation.mutate(values))}>
          <Stack gap="md">
            <Text size="sm">Tej operacji nie można cofnąć. Podaj hasło, aby potwierdzić usunięcie konta.</Text>
            {error && !isPasswordError(error) && <Alert color="red">{error.message}</Alert>}
            <PasswordInput
              label="Hasło"
              autoComplete="current-password"
              data-autofocus
              key={form.key('password')}
              {...form.getInputProps('password')}
            />
            <Group justify="flex-end">
              <Button variant="default" onClick={handleClose} disabled={deleteMutation.isPending}>
                Anuluj
              </Button>
              <Button type="submit" color="red" loading={deleteMutation.isPending}>
                Usuń konto na stałe
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </>
  )
}

export default DeleteAccountSection