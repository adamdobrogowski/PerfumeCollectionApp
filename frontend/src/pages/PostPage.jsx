import { Alert, Button, Container, Group, Skeleton, Stack, Text } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { fetchCurrentUser } from '../api/auth.js'
import { ApiError } from '../api/client.js'
import { CURRENT_USER_KEY } from '../auth/useCurrentUser.js'
import PostCard from '../feed/PostCard.jsx'
import { usePost } from '../feed/useFeed.js'
import { useMyProfile } from '../profiles/useProfile.js'
import PageHeader from '../shared/ui/PageHeader.jsx'

function PostPage() {
  const { postId } = useParams()
  const navigate = useNavigate()

  const location = useLocation()
  const canGoBack = location.key !== 'default'

  function handleBack() {
    if (canGoBack) {
      navigate(-1)
    } else {
      navigate('/feed')
    }
  }

  const { data: post, isPending, isError, error, refetch } = usePost(postId)
  const { data: myProfile } = useMyProfile()
  const { data: currentUser } = useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: fetchCurrentUser,
    staleTime: Infinity,
  })

  const currentUserId = myProfile?.id ?? null
  const isAdmin = (currentUser?.role ?? currentUser?.user?.role) === 'admin'

  let content
  if (isError) {
    const isMissingOrHidden =
      error instanceof ApiError && (error.status === 404 || error.status === 403 || error.status === 400)

    content = (
      <Alert
        color="red"
        title={isMissingOrHidden ? 'Nie znaleziono wpisu' : 'Nie udało się pobrać wpisu'}
      >
        <Stack gap="xs" align="flex-start">
          <Text size="sm">
            {isMissingOrHidden
              ? 'Wpis nie istnieje albo należy do prywatnego profilu, którego nie obserwujesz.'
              : error.message}
          </Text>
          <Group gap="xs">
            {!isMissingOrHidden && (
              <Button variant="default" size="xs" onClick={() => refetch()}>
                Spróbuj ponownie
              </Button>
            )}
            <Button component={Link} to="/feed" variant="light" size="xs">
              Wróć na tablicę
            </Button>
          </Group>
        </Stack>
      </Alert>
    )
  } else if (isPending || !post) {
    content = <Skeleton height={220} radius="md" />
  } else {
    content = (
      <PostCard
        key={post.id}
        post={post}
        currentUserId={currentUserId}
        isAdmin={isAdmin}
        defaultCommentsOpen
        onDeleted={() => navigate('/feed', { replace: true })}
      />
    )
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="md">
        <Group>
          <Button variant="subtle" size="xs" px={0} onClick={handleBack}>
            {canGoBack ? '← Wróć' : '← Wróć na tablicę'}
          </Button>
        </Group>
        <PageHeader title="Wpis" subtitle="Szczegóły posta i komentarze." />
        {content}
      </Stack>
    </Container>
  )
}

export default PostPage