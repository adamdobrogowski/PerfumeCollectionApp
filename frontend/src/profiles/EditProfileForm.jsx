import { useState } from 'react'
import { Alert, Button, Group, Paper, Stack, Switch, Text, Textarea, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { ApiError } from '../api/client.js'
import { useUpdateMyProfile } from './useProfile.js'

const DISPLAY_NAME_MIN = 3
const DISPLAY_NAME_MAX = 30
const DISPLAY_NAME_REGEX = /^[A-Za-z0-9._-]+$/
const BIO_MAX = 300

function EditProfileForm({ profile, onCancel, onSaved }) {
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [isPrivate, setIsPrivate] = useState(profile.isPrivate)
  const [shelfIsPrivate, setShelfIsPrivate] = useState(profile.shelfIsPrivate)
  const [fieldErrors, setFieldErrors] = useState({})

  const updateMutation = useUpdateMyProfile()

  const willAutoAccept = profile.isPrivate && !isPrivate && profile.pendingRequestsCount > 0
  const bioLength = Array.from(bio.trim()).length

  async function handleSubmit(event) {
    event.preventDefault()

    const trimmedName = displayName.trim()
    const trimmedBio = bio.trim()
    const nextBio = trimmedBio.length === 0 ? null : trimmedBio
    const errors = {}

    if (trimmedName.length < DISPLAY_NAME_MIN || trimmedName.length > DISPLAY_NAME_MAX) {
      errors.displayName = `Nick musi mieć od ${DISPLAY_NAME_MIN} do ${DISPLAY_NAME_MAX} znaków.`
    } else if (!DISPLAY_NAME_REGEX.test(trimmedName)) {
      errors.displayName = 'Nick może zawierać wyłącznie litery bez polskich znaków, cyfry oraz znaki _ . -'
    }

    if (nextBio !== null && Array.from(nextBio).length > BIO_MAX) {
      errors.bio = `Bio może mieć maksymalnie ${BIO_MAX} znaków.`
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    const patch = {}
    if (trimmedName !== profile.displayName) {
      patch.displayName = trimmedName
    }
    if (nextBio !== (profile.bio ?? null)) {
      patch.bio = nextBio
    }
    if (isPrivate !== profile.isPrivate) {
      patch.isPrivate = isPrivate
    }
    if (shelfIsPrivate !== profile.shelfIsPrivate) {
      patch.shelfIsPrivate = shelfIsPrivate
    }

    if (Object.keys(patch).length === 0) {
      onSaved?.()
      return
    }

    setFieldErrors({})
    try {
      await updateMutation.mutateAsync(patch)
      notifications.show({ color: 'teal', message: 'Zmiany w profilu zostały zapisane.' })
      onSaved?.()
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        setFieldErrors(error.fields)
      }
    }
  }

  return (
    <Paper withBorder p="md" radius="md">
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Text fw={600}>Edycja profilu</Text>

          <TextInput
            label="Nick"
            description="3–30 znaków: litery bez polskich znaków, cyfry oraz _ . -"
            maxLength={DISPLAY_NAME_MAX}
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.currentTarget.value)
              if (fieldErrors.displayName) {
                setFieldErrors((prev) => ({ ...prev, displayName: undefined }))
              }
            }}
            error={fieldErrors.displayName}
          />

          <Stack gap={4}>
            <Textarea
              label="Bio"
              placeholder="Napisz kilka słów o swoich ulubionych nutach albo kolekcji…"
              autosize
              minRows={2}
              maxRows={6}
              maxLength={BIO_MAX}
              value={bio}
              onChange={(event) => {
                setBio(event.currentTarget.value)
                if (fieldErrors.bio) {
                  setFieldErrors((prev) => ({ ...prev, bio: undefined }))
                }
              }}
              error={fieldErrors.bio}
            />
            <Text size="xs" c={bioLength > BIO_MAX ? 'red' : 'dimmed'}>
              {bioLength}/{BIO_MAX} znaków
            </Text>
          </Stack>

          <Switch
            label="Profil prywatny"
            description="Posty, oś czasu i listy obserwujących widzą wyłącznie zaakceptowani obserwujący."
            checked={isPrivate}
            onChange={(event) => setIsPrivate(event.currentTarget.checked)}
          />

          {willAutoAccept && (
            <Alert color="yellow" py="xs">
              <Text size="xs">
                Przełączenie profilu na publiczny automatycznie zaakceptuje wszystkie oczekujące prośby (
                {profile.pendingRequestsCount}).
              </Text>
            </Alert>
          )}

          <Switch
            label="Prywatna półka"
            description="Ukrywa Twoją kolekcję perfum przed innymi użytkownikami."
            checked={shelfIsPrivate}
            onChange={(event) => setShelfIsPrivate(event.currentTarget.checked)}
          />

          <Group justify="flex-end" gap="xs">
            <Button variant="default" disabled={updateMutation.isPending} onClick={onCancel}>
              Anuluj
            </Button>
            <Button type="submit" loading={updateMutation.isPending}>
              Zapisz zmiany
            </Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  )
}

export default EditProfileForm