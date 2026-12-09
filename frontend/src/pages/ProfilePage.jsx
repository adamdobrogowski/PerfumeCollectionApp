import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Container,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Tabs,
  Text,
  UnstyledButton,
} from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { fetchCurrentUser } from '../api/auth.js'
import { ApiError } from '../api/client.js'
import { CURRENT_USER_KEY } from '../auth/useCurrentUser.js'
import EditProfileForm from '../profiles/EditProfileForm.jsx'
import FollowButton from '../profiles/FollowButton.jsx'
import FollowListModal from '../profiles/FollowListModal.jsx'
import FollowRequestsSection from '../profiles/FollowRequestsSection.jsx'
import ProfileSearchSection from '../profiles/ProfileSearchSection.jsx'
import ProfileTimeline from '../profiles/ProfileTimeline.jsx'
import { useMyProfile, useProfile } from '../profiles/useProfile.js'
import PageHeader from '../shared/ui/PageHeader.jsx'
import StatCard from '../shared/ui/StatCard.jsx'
import ProfileShelf from '../profiles/ProfileShelf.jsx'

function formatJoinDate(value) {
  return new Date(value).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ProfilePage() {
  const { userId: paramUserId } = useParams()
  const [editing, setEditing] = useState(false)
  const [listModalMode, setListModalMode] = useState(null)
  const [tabState, setTabState] = useState({ userId: null, tab: 'posts' })

  const myProfileQuery = useMyProfile()
  const { data: currentUser } = useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: fetchCurrentUser,
    staleTime: Infinity,
  })

  const myId = myProfileQuery.data?.id ?? null
  const isOwnView =
    !paramUserId || (myId !== null && paramUserId.toLowerCase() === myId.toLowerCase())

  const otherProfileQuery = useProfile(paramUserId, {
    enabled: Boolean(paramUserId) && !isOwnView,
  })

  const activeQuery = isOwnView ? myProfileQuery : otherProfileQuery
  const profile = activeQuery.data
  const isAdmin = (currentUser?.role ?? currentUser?.user?.role) === 'admin'

  if (activeQuery.isError) {
    const isNotFound =
      activeQuery.error instanceof ApiError &&
      (activeQuery.error.status === 404 || activeQuery.error.status === 400)

    return (
      <Container size="md" py="xl">
        <PageHeader title="Profil" />
        <Alert color="red" title={isNotFound ? 'Nie znaleziono profilu' : 'Nie udało się pobrać profilu'}>
          <Stack gap="xs" align="flex-start">
            <Text size="sm">{activeQuery.error.message}</Text>
            <Group gap="xs">
              {!isNotFound && (
                <Button variant="default" size="xs" onClick={() => activeQuery.refetch()}>
                  Spróbuj ponownie
                </Button>
              )}
              <Button component={Link} to="/feed" variant="light" size="xs">
                Wróć na tablicę
              </Button>
            </Group>
          </Stack>
        </Alert>
      </Container>
    )
  }

  if (activeQuery.isPending || !profile) {
    return (
      <Container size="md" py="xl">
        <PageHeader title="Profil" />
        <Stack gap="lg">
          <Skeleton height={140} radius="md" />
          <SimpleGrid cols={3} spacing="md">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} height={84} radius="md" />
            ))}
          </SimpleGrid>
          <Skeleton height={160} radius="md" />
        </Stack>
      </Container>
    )
  }

  const canViewPosts = isOwnView ? true : profile.canViewPosts
  const canViewShelf = isOwnView ? true : (profile.canViewShelf ?? (canViewPosts && !profile.shelfIsPrivate))
  const activeTab = tabState.userId === profile.id ? tabState.tab : 'posts'
  const showFollowRequests =
    isOwnView && (profile.isPrivate || profile.pendingRequestsCount > 0)

  return (
    <Container size="md" py="xl">
      <PageHeader
        title={profile.displayName}
        subtitle={
          isOwnView
            ? 'Twój profil, ustawienia prywatności i obserwujący.'
            : `Profil użytkownika · dołączył(a) ${formatJoinDate(profile.createdAt)}`
        }
      />

      <Stack gap="lg">
        <Paper withBorder p="md" radius="md">
          <Stack gap="sm">
            <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
              <Group gap="xs" wrap="wrap">
                <Badge
                  variant="light"
                  color={profile.isPrivate ? 'orange' : 'teal'}
                  tt="none"
                  fw={500}
                >
                  {profile.isPrivate ? 'Profil prywatny' : 'Profil publiczny'}
                </Badge>
                {isOwnView && (
                  <Badge variant="light" color="gray" tt="none" fw={400}>
                    {profile.shelfIsPrivate ? 'Półka prywatna' : 'Półka publiczna'}
                  </Badge>
                )}
                {!isOwnView && profile.isFollowedBy && (
                  <Badge variant="light" color="bronze" tt="none" fw={400}>
                    Obserwuje Cię
                  </Badge>
                )}
              </Group>

              {isOwnView ? (
                <Button
                  size="xs"
                  variant={editing ? 'light' : 'default'}
                  onClick={() => setEditing((prev) => !prev)}
                >
                  {editing ? 'Zamknij edycję' : 'Edytuj profil'}
                </Button>
              ) : (
                <FollowButton
                  userId={profile.id}
                  followStatus={profile.followStatus}
                  isPrivate={profile.isPrivate}
                  size="xs"
                />
              )}
            </Group>

            {profile.bio ? (
              <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {profile.bio}
              </Text>
            ) : (
              isOwnView && (
                <Text size="sm" c="dimmed">
                  Nie masz jeszcze opisu bio. Kliknij „Edytuj profil”, aby dodać kilka słów o sobie.
                </Text>
              )
            )}

            {isOwnView && (
              <Text size="xs" c="dimmed">
                Dołączyłeś(-aś) {formatJoinDate(profile.createdAt)}
              </Text>
            )}
          </Stack>
        </Paper>

        <SimpleGrid cols={3} spacing="md">
          <StatCard label="Wpisy" value={profile.postsCount} />

          {canViewPosts ? (
            <UnstyledButton
              aria-label="Pokaż listę obserwujących"
              onClick={() => setListModalMode('followers')}
              style={{ textAlign: 'left', width: '100%' }}
            >
              <StatCard label="Obserwujący" value={profile.followersCount} />
            </UnstyledButton>
          ) : (
            <StatCard label="Obserwujący" value={profile.followersCount} />
          )}

          {canViewPosts ? (
            <UnstyledButton
              aria-label="Pokaż listę obserwowanych"
              onClick={() => setListModalMode('following')}
              style={{ textAlign: 'left', width: '100%' }}
            >
              <StatCard label="Obserwowani" value={profile.followingCount} />
            </UnstyledButton>
          ) : (
            <StatCard label="Obserwowani" value={profile.followingCount} />
          )}
        </SimpleGrid>

        {isOwnView && editing && (
          <EditProfileForm
            key={profile.updatedAt}
            profile={profile}
            onCancel={() => setEditing(false)}
            onSaved={() => setEditing(false)}
          />
        )}

        {showFollowRequests && <FollowRequestsSection enabled={showFollowRequests} />}

        {isOwnView && <ProfileSearchSection />}

              <Tabs
        value={activeTab}
        onChange={(value) => setTabState({ userId: profile.id, tab: value ?? 'posts' })}
      >
        <Tabs.List mb="md">
          <Tabs.Tab value="posts">Wpisy</Tabs.Tab>
          <Tabs.Tab value="shelf">Półka</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="posts">
          <ProfileTimeline
            key={profile.id}
            userId={profile.id}
            canViewPosts={canViewPosts}
            isOwnProfile={isOwnView}
            currentUserId={myId}
            isAdmin={isAdmin}
          />
        </Tabs.Panel>

        <Tabs.Panel value="shelf">
          <ProfileShelf
            key={profile.id}
            userId={profile.id}
            canViewPosts={canViewPosts}
            canViewShelf={canViewShelf}
            isOwnProfile={isOwnView}
            active={activeTab === 'shelf'}
          />
        </Tabs.Panel>
      </Tabs>
      </Stack>

      <FollowListModal
        key={profile.id}
        userId={profile.id}
        mode={canViewPosts ? listModalMode : null}
        isOwnProfile={isOwnView}
        onClose={() => setListModalMode(null)}
      />
    </Container>
  )
}

export default ProfilePage