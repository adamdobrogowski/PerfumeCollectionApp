import { useState } from 'react'
import { Alert, Button, Group, Paper, SegmentedControl, Skeleton, Stack, Text, Title } from '@mantine/core'
import { FILTER_KIND_OPTIONS } from '../feed/feedLabels.js'
import PostCard from '../feed/PostCard.jsx'
import { useAuthorPosts } from '../feed/useFeed.js'

const DEFAULT_KIND = 'all'

function ProfileTimeline({ userId, canViewPosts, isOwnProfile, currentUserId, isAdmin }) {
  const [kindFilter, setKindFilter] = useState(DEFAULT_KIND)
  const apiKind = kindFilter === DEFAULT_KIND ? null : kindFilter

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useAuthorPosts(userId, { kind: apiKind, enabled: canViewPosts })

  if (!canViewPosts) {
    return (
      <Paper withBorder p="lg" radius="md">
        <Stack gap={4}>
          <Title order={4} fz="1rem">
            Ten profil jest prywatny
          </Title>
          <Text size="sm" c="dimmed">
            Wyślij prośbę o obserwowanie i poczekaj na akceptację, aby zobaczyć wpisy tego użytkownika.
          </Text>
        </Stack>
      </Paper>
    )
  }

  const posts = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center" gap="sm" wrap="wrap">
        <Title order={3} fz="1.1rem">
          {isOwnProfile ? 'Twoje wpisy' : 'Wpisy'}
        </Title>
        <SegmentedControl
          aria-label="Filtr wpisów na profilu"
          size="xs"
          value={kindFilter}
          onChange={setKindFilter}
          data={FILTER_KIND_OPTIONS}
        />
      </Group>

      {isError ? (
        <Alert color="red" title="Nie udało się pobrać wpisów">
          <Stack gap="xs" align="flex-start">
            <Text size="sm">{error.message}</Text>
            <Button variant="default" size="xs" onClick={() => refetch()}>
              Spróbuj ponownie
            </Button>
          </Stack>
        </Alert>
      ) : isPending ? (
        <Stack gap="md">
          {[0, 1].map((index) => (
            <Skeleton key={index} height={150} radius="md" />
          ))}
        </Stack>
      ) : posts.length === 0 ? (
        <Text size="sm" c="dimmed">
          {kindFilter === DEFAULT_KIND
            ? isOwnProfile
              ? 'Nie masz jeszcze żadnych wpisów na tablicy.'
              : 'Ten użytkownik nie opublikował jeszcze żadnych wpisów.'
            : 'Brak wpisów w wybranej kategorii.'}
        </Text>
      ) : (
        <Stack gap="md">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
            />
          ))}

          {hasNextPage && (
            <Button
              variant="default"
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              Pokaż więcej
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  )
}

export default ProfileTimeline