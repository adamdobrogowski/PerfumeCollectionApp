import { AppShell, Button, Group } from '@mantine/core'
import { Outlet } from 'react-router'
import { useLogout } from '../auth/useLogout.js'
import BrandLogo from './BrandLogo.jsx'
import classes from './Nav.module.css'

const HEADER_HEIGHT = 60

function OnboardingLayout() {
  const logoutMutation = useLogout()

  return (
    <AppShell header={{ height: HEADER_HEIGHT }} padding="md">
      <AppShell.Header className={classes.header}>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <BrandLogo />
          <Button variant="default" loading={logoutMutation.isPending} onClick={() => logoutMutation.mutate()}>
            Wyloguj
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}

export default OnboardingLayout