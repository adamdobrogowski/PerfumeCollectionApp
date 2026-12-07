import {
  Alert,
  Button,
  Container,
  Group,
  SegmentedControl,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { fetchCurrentUser } from '../api/auth.js'
import { CURRENT_USER_KEY } from '../auth/useCurrentUser.js'
import { FILTER_KIND_OPTIONS, SCOPE_OPTIONS } from '../feed/feedLabels.js'
import PostCard from '../feed/PostCard.jsx'
import PostComposer from '../feed/PostComposer.jsx'
import { useFeed } from '../feed/useFeed.js'
import { useMyProfile } from '../profiles/useProfile.js'
import PageHeader from '../shared/ui/PageHeader.jsx'

const DEFAULT_SCOPE = 'global'
const DEFAULT_KIND = 'all'
const VALID_SCOPES = new Set(SCOPE_OPTIONS.map((option) => option.value))
const VALID_KINDS = new Set(FILTER_KIND_OPTIONS.map((option) => option.value))

function FeedPage() {
  const [params, setParams] = useSearchParams()
  const requestedScope = params.get('scope')
  const scope = VALID_SCOPES.has(requestedScope) ? requestedScope : DEFAULT_SCOPE
  const requestedKind = params.get('kind')
  const kindFilter = VALID_KINDS.has(requestedKind) ? requestedKind : DEFAULT_KIND
  const apiKind = kindFilter === DEFAULT_KIND ? null : kindFilter

  const { data: myProfile } = useMyProfile()
  const { data: currentUser } = useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: fetchCurrentUser,
    staleTime: Infinity,
  })

  const currentUserId = myProfile?.id ?? null
  const isAdmin = (currentUser?.role ?? currentUser?.user?.role) === 'admin'

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useFeed({ scope, kind: apiKind })

  function updateParams(nextScope, nextKind) {
    const next = {}
    if (nextScope !== DEFAULT_SCOPE) {
      next.scope = nextScope
    }
    if (nextKind !== DEFAULT_KIND) {
      next.kind = nextKind
    }
    setParams(next, { replace: true })
  }

  const posts = data?.pages.flatMap((page) => page.items) ?? []

  let feedContent
  if (isError) {
    feedContent = (
      <Alert color="red" title="Nie udało się pobrać tablicy">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (isPending) {
    feedContent = (
      <Stack gap="md">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} height={160} radius="md" />
        ))}
      </Stack>
    )
  } else if (posts.length === 0) {
    feedContent = (
      <Stack gap="xs" align="flex-start" py="md">
        <Text fw={500}>
          {scope === 'following'
            ? 'Brak postów od obserwowanych użytkowników'
            : 'Brak wpisów do wyświetlenia'}
        </Text>
        <Text size="sm" c="dimmed">
          {scope === 'following'
            ? 'Zaobserwuj innych użytkowników albo przełącz widok na tablicę globalną.'
            : 'Bądź pierwszą osobą, która doda wpis w tej kategorii.'}
        </Text>
      </Stack>
    )
  } else {
    feedContent = (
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
    )
  }

  return (
    <Container size="md" py="xl">
      <PageHeader
        title="Tablica"
        subtitle="Wpisy społeczności, zapachy dnia (SOTD) i dyskusje o perfumach."
      />

      <Stack gap="lg">
        <PostComposer />

        <Group justify="space-between" align="center" gap="sm" wrap="wrap">
          <SegmentedControl
            aria-label="Zakres tablicy"
            value={scope}
            onChange={(value) => updateParams(value, kindFilter)}
            data={SCOPE_OPTIONS}
          />
          <SegmentedControl
            aria-label="Filtr rodzaju posta"
            size="xs"
            value={kindFilter}
            onChange={(value) => updateParams(scope, value)}
            data={FILTER_KIND_OPTIONS}
          />
        </Group>

        {feedContent}
      </Stack>
    </Container>
  )
}

export default FeedPage