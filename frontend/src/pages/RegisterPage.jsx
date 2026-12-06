import { Alert, Anchor, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { register } from '../api/auth.js'
import { CURRENT_USER_KEY } from '../auth/useCurrentUser.js'
import { clearUserData } from '../auth/clearUserData.js'

const PASSWORD_MIN_LENGTH = 12
const PASSWORD_MAX_LENGTH = 128
const DISPLAY_NAME_MIN_LENGTH = 3
const DISPLAY_NAME_MAX_LENGTH = 30
const DISPLAY_NAME_PATTERN = /^[A-Za-z0-9_.-]+$/

function isFieldError(error) {
  return (error.status === 400 || error.status === 409) && error.fields !== null
}

function RegisterPage() {
  const queryClient = useQueryClient()

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { displayName: '', email: '', password: '' },
    validate: {
      displayName: (value) => {
        const length = Array.from(value).length
        if (length < DISPLAY_NAME_MIN_LENGTH || length > DISPLAY_NAME_MAX_LENGTH) {
          return `Nick musi mieć od ${DISPLAY_NAME_MIN_LENGTH} do ${DISPLAY_NAME_MAX_LENGTH} znaków.`
        }
        if (!DISPLAY_NAME_PATTERN.test(value)) {
          return 'Nick może zawierać tylko litery bez polskich znaków, cyfry oraz znaki _ . - (bez spacji).'
        }
        return null
      },
      email: (value) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? null : 'Podaj poprawny adres e-mail.'),
      password: (value) => {
        const length = Array.from(value).length
        return length >= PASSWORD_MIN_LENGTH && length <= PASSWORD_MAX_LENGTH
          ? null
          : `Hasło musi mieć od ${PASSWORD_MIN_LENGTH} do ${PASSWORD_MAX_LENGTH} znaków.`
      },
    },
  })

  const registerMutation = useMutation({
    mutationFn: ({ email, password, displayName }) => register(email, password, displayName),
    onSuccess: (user) => {
      clearUserData(queryClient)
      queryClient.setQueryData(CURRENT_USER_KEY, user)
    },
    onError: (error) => {
      if ((error.status === 400 || error.status === 409) && error.fields) {
        form.setErrors(error.fields)
      }
    },
  })

  const error = registerMutation.error

  return (
    <Container size={440} py="xl">
      <Paper withBorder p="xl">
        <Stack gap="lg">
          <div>
            <Title order={1} fz={{ base: '1.5rem', sm: '2rem' }}>
              Rejestracja
            </Title>
            <Text c="dimmed" size="sm" mt={4}>
              Załóż konto, a potem wskażesz perfumy, które lubisz.
            </Text>
          </div>
          <form onSubmit={form.onSubmit((values) => registerMutation.mutate(values))}>
            <Stack gap="md">
              {error && !isFieldError(error) && <Alert color="red">{error.message}</Alert>}
              <TextInput
                label="Nick"
                description={`${DISPLAY_NAME_MIN_LENGTH}–${DISPLAY_NAME_MAX_LENGTH} znaków: litery bez polskich znaków, cyfry oraz _ . -`}
                autoComplete="username"
                key={form.key('displayName')}
                {...form.getInputProps('displayName')}
              />
              <TextInput
                label="Adres e-mail"
                autoComplete="email"
                key={form.key('email')}
                {...form.getInputProps('email')}
              />
              <PasswordInput
                label="Hasło"
                description={`Minimum ${PASSWORD_MIN_LENGTH} znaków.`}
                autoComplete="new-password"
                key={form.key('password')}
                {...form.getInputProps('password')}
              />
              <Button type="submit" loading={registerMutation.isPending}>
                Załóż konto
              </Button>
            </Stack>
          </form>
          <Text size="sm" ta="center">
            Masz już konto?{' '}
            <Anchor component={Link} to="/login">
              Zaloguj się
            </Anchor>
          </Text>
        </Stack>
      </Paper>
    </Container>
  )
}

export default RegisterPage