import { Alert, Button, PasswordInput, Stack } from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { useMutation } from '@tanstack/react-query'
import { changePassword } from '../api/auth.js'

const PASSWORD_MIN_LENGTH = 12
const PASSWORD_MAX_LENGTH = 128

function isFieldError(error) {
  return (error.status === 400 && error.fields !== null) || error.status === 403
}

function ChangePasswordForm() {
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { currentPassword: '', newPassword: '' },
    validate: {
      currentPassword: (value) => (value.length > 0 ? null : 'Podaj obecne hasło.'),
      newPassword: (value, values) => {
        const length = Array.from(value).length
        if (length < PASSWORD_MIN_LENGTH || length > PASSWORD_MAX_LENGTH) {
          return `Hasło musi mieć od ${PASSWORD_MIN_LENGTH} do ${PASSWORD_MAX_LENGTH} znaków.`
        }
        if (value === values.currentPassword) {
          return 'Nowe hasło musi różnić się od obecnego.'
        }
        return null
      },
    },
  })

  const changeMutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }) => changePassword(currentPassword, newPassword),
    onSuccess: () => {
      form.reset()
      notifications.show({
        color: 'green',
        title: 'Hasło zostało zmienione',
        message: 'Pozostałe urządzenia zostały wylogowane.',
      })
    },
    onError: (error) => {
      if (error.status === 400 && error.fields) {
        form.setErrors(error.fields)
      } else if (error.status === 403) {
        form.setFieldError('currentPassword', error.message)
      }
    },
  })

  const error = changeMutation.error

  return (
    <form onSubmit={form.onSubmit((values) => changeMutation.mutate(values))}>
      <Stack gap="md">
        {error && !isFieldError(error) && <Alert color="red">{error.message}</Alert>}
        <PasswordInput
          label="Obecne hasło"
          autoComplete="current-password"
          key={form.key('currentPassword')}
          {...form.getInputProps('currentPassword')}
        />
        <PasswordInput
          label="Nowe hasło"
          description={`${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} znaków.`}
          autoComplete="new-password"
          key={form.key('newPassword')}
          {...form.getInputProps('newPassword')}
        />
        <Button type="submit" loading={changeMutation.isPending} w="fit-content">
          Zmień hasło
        </Button>
      </Stack>
    </form>
  )
}

export default ChangePasswordForm