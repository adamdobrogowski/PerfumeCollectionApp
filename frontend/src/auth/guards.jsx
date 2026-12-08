import { Button, Center, Loader, Stack, Text } from '@mantine/core'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useCurrentUser } from './useCurrentUser.js'
import ForbiddenPage from '../pages/ForbiddenPage.jsx'

function SessionCheckScreen({ error, onRetry }) {
  return (
    <Center h="100vh">
      {error ? (
        <Stack align="center" gap="sm">
          <Text>{error.message}</Text>
          <Button variant="light" onClick={() => onRetry()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      ) : (
        <Loader />
      )}
    </Center>
  )
}

function useSessionState() {
  const query = useCurrentUser()
  const isChecking = query.isPending || (query.error && query.data === undefined)
  return { ...query, isChecking }
}

export function RequireAuth() {
  const { data: user, isChecking, error, refetch } = useSessionState()
  const location = useLocation()

  if (isChecking) {
    return <SessionCheckScreen error={error} onRetry={refetch} />
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

export function RequireGuest() {
  const { data: user, isChecking, error, refetch } = useSessionState()
  const location = useLocation()

  if (isChecking) {
    return <SessionCheckScreen error={error} onRetry={refetch} />
  }
  if (user) {
    return <Navigate to={location.state?.from ?? '/discover'} replace />
  }
  return <Outlet />
}

export function RequireOnboardingDone() {
  const { data: user } = useCurrentUser()

  if (user.onboardingCompleted === false) {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}

export function RequireOnboardingPending() {
  const { data: user } = useCurrentUser()

  if (user.onboardingCompleted !== false) {
    return <Navigate to="/discover" replace />
  }
  return <Outlet />
}

export function RequireAdmin() {
  const { data: user } = useCurrentUser()

  if (user.role !== 'admin') {
    return <ForbiddenPage />
  }
  return <Outlet />
}