import { useState } from 'react'
import { Alert, Button, SegmentedControl, Skeleton, Stack, Text, TextInput } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import AppIcon from '../layout/icons.jsx'
import CardSection from '../perfume/CardSection.jsx'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import AdminUserCard from './AdminUserCard.jsx'
import { DEFAULT_USER_STATUS, USER_SEARCH_MAX_LENGTH, USER_STATUS_OPTIONS, formatAccountCount } from './adminRules.js'
import { useAdminUsers } from './useAdminUsers.js'
import { useSetUserBlocked } from './useSetUserBlocked.js'

function buildBlockConfirmation(user) {
  const who = user.displayName ? `Użytkownik ${user.displayName}` : 'Ten użytkownik'
  return {
    title: 'Zablokować konto?',
    message: `${who} nie będzie mógł się zalogować, a jego otwarta sesja zostanie zakończona. Jego posty, komentarze i recenzje pozostaną widoczne.`,
    confirmLabel: 'Zablokuj',
  }
}

function UsersPanel() {
  const [text, setText] = useState('')
  const [status, setStatus] = useState(DEFAULT_USER_STATUS)
  const [debouncedText] = useDebouncedValue(text, 400)
  const phrase = debouncedText.trim()
  const { data, isError, error, refetch, isPlaceholderData, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useAdminUsers({ phrase, status })
  const setBlocked = useSetUserBlocked()
  const { ask, modalProps } = useConfirmation()
  const pendingUserId = setBlocked.isPending ? setBlocked.variables.userId : null

  let hint
  let content

  if (!data && isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać użytkowników">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (!data) {
    content = <Skeleton height={96} radius="md" />
  } else {
    const users = data.pages.flatMap((page) => page.items)
    hint = formatAccountCount(data.pages[data.pages.length - 1].total)

    if (users.length === 0) {
      content = (
        <Text size="sm" c="dimmed">
          Żadne konto nie pasuje do wybranych kryteriów.
        </Text>
      )
    } else {
      content = (
        <Stack gap="md">
          <Stack gap="sm" style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
            {users.map((user) => (
              <AdminUserCard
                key={user.id}
                user={user}
                busy={pendingUserId === user.id}
                onBlock={() =>
                  ask(buildBlockConfirmation(user), () => setBlocked.mutate({ userId: user.id, block: true }))
                }
                onUnblock={() => setBlocked.mutate({ userId: user.id, block: false })}
              />
            ))}
          </Stack>
          {hasNextPage && !isPlaceholderData && (
            <Button variant="default" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>
              Pokaż więcej
            </Button>
          )}
        </Stack>
      )
    }
  }

  return (
    <>
      <CardSection title="Użytkownicy" hint={hint}>
        <Stack gap="md">
          <Stack gap="sm">
            <TextInput
              leftSection={<AppIcon name="search" size={16} />}
              placeholder="Szukaj po nicku"
              aria-label="Szukaj użytkownika po nicku"
              maxLength={USER_SEARCH_MAX_LENGTH}
              value={text}
              onChange={(event) => setText(event.currentTarget.value)}
            />
            <SegmentedControl
              fullWidth
              aria-label="Filtr statusu konta"
              data={USER_STATUS_OPTIONS}
              value={status}
              onChange={setStatus}
            />
          </Stack>
          {content}
        </Stack>
      </CardSection>
      <ConfirmModal {...modalProps} />
    </>
  )
}

export default UsersPanel