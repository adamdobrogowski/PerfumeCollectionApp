import { useState } from 'react'
import {
  Alert,
  Badge,
  CloseButton,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { Link } from 'react-router'
import AppIcon from '../layout/icons.jsx'
import FollowButton from './FollowButton.jsx'
import { useProfileSearch } from './useProfile.js'

function ProfileSearchSection() {
  const [query, setQuery] = useState('')
  const [debouncedQuery] = useDebouncedValue(query, 350)
  const trimmed = debouncedQuery.trim()

  const { data, isPending, isError, error } = useProfileSearch(trimmed, {
    limit: 10,
    enabled: trimmed.length > 0,
  })

  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="sm">
        <Title order={4} fz="1rem">
          Znajdź użytkowników
        </Title>

        <TextInput
          placeholder="Wpisz nick użytkownika…"
          aria-label="Szukaj użytkowników po nicku"
          leftSection={<AppIcon name="search" size={16} />}
          rightSection={
            query !== '' ? (
              <CloseButton aria-label="Wyczyść wyszukiwanie" onClick={() => setQuery('')} />
            ) : null
          }
          rightSectionPointerEvents="all"
          maxLength={50}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />

        {trimmed.length === 0 ? (
          <Text size="xs" c="dimmed">
            Wpisz fragment nicku, aby odnaleźć inne profile i zacząć je obserwować.
          </Text>
        ) : isError ? (
          <Alert color="red" py="xs">
            <Text size="xs">{error.message}</Text>
          </Alert>
        ) : isPending ? (
          <Group gap="xs" py="xs">
            <Loader size="xs" />
            <Text size="xs" c="dimmed">
              Szukam profili…
            </Text>
          </Group>
        ) : data.items.length === 0 ? (
          <Text size="sm" c="dimmed">
            Nie znaleziono użytkowników pasujących do „{trimmed}”.
          </Text>
        ) : (
          <Stack gap="xs">
            {data.items.map((user) => (
              <Paper key={user.id} withBorder p="xs" radius="sm">
                <Group justify="space-between" align="center" gap="sm" wrap="nowrap">
                  <Stack gap={2} style={{ minWidth: 0 }}>
                    <Group gap={6} wrap="nowrap">
                      <Text
                        component={Link}
                        to={user.isOwnProfile ? '/profile' : `/profiles/${user.id}`}
                        size="sm"
                        fw={600}
                        truncate="end"
                        style={{ textDecoration: 'none', color: 'inherit' }}
                      >
                        {user.displayName}
                      </Text>
                      {user.isPrivate && (
                        <Badge size="xs" variant="light" color="gray" tt="none" fw={400}>
                          Prywatny
                        </Badge>
                      )}
                      {user.isOwnProfile && (
                        <Badge size="xs" variant="light" tt="none" fw={400}>
                          To Ty
                        </Badge>
                      )}
                    </Group>
                    {user.bio && (
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {user.bio}
                      </Text>
                    )}
                  </Stack>

                  {!user.isOwnProfile && (
                    <FollowButton
                      userId={user.id}
                      followStatus={user.followStatus}
                      isPrivate={user.isPrivate}
                      size="compact-xs"
                    />
                  )}
                </Group>
              </Paper>
            ))}
          </Stack>
        )}
      </Stack>
    </Paper>
  )
}

export default ProfileSearchSection