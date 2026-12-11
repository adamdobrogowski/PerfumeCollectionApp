import { Avatar, Box, Menu, Text, UnstyledButton, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import { Link } from 'react-router'
import { useCurrentUser } from '../auth/useCurrentUser.js'
import { useLogout } from '../auth/useLogout.js'
import AppIcon from './icons.jsx'
import classes from './Nav.module.css'

function getAvatarLetter(user) {
  const source = user.displayName ?? user.email
  return source.match(/[A-Za-z0-9]/)?.[0].toUpperCase() ?? '?'
}

function UserMenu() {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const { setColorScheme } = useMantineColorScheme()
  const computedColorScheme = useComputedColorScheme('light')
  const isLight = computedColorScheme === 'light'

  return (
    <Menu position="bottom-end" width={240} radius="md" shadow="md" transitionProps={{ duration: 0 }} floatingStrategy="fixed">
      <Menu.Target>
        <UnstyledButton className={classes.avatarButton} aria-label="Menu użytkownika">
          <Avatar size={40} radius="xl" color="bronze" variant="filled">
            {getAvatarLetter(user)}
          </Avatar>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        {user.displayName ? (
          <Box px="sm" py={6}>
            <Text size="sm" fw={600} truncate>
              {user.displayName}
            </Text>
            <Text size="xs" c="dimmed" truncate>
              {user.email}
            </Text>
          </Box>
        ) : (
          <Menu.Label>{user.email}</Menu.Label>
        )}
        <Menu.Item component={Link} to="/settings" leftSection={<AppIcon name="settings" size={16} />}>
          Ustawienia konta
        </Menu.Item>
        {user.role === 'admin' && (
          <Menu.Item component={Link} to="/admin" leftSection={<AppIcon name="shield" size={16} />}>
            Panel administratora
          </Menu.Item>
        )}
        <Menu.Item
          leftSection={<AppIcon name={isLight ? 'moon' : 'sun'} size={16} />}
          onClick={() => setColorScheme(isLight ? 'dark' : 'light')}
        >
          {isLight ? 'Motyw ciemny' : 'Motyw jasny'}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item
          color="red"
          leftSection={<AppIcon name="logout" size={16} />}
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
        >
          Wyloguj
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}

export default UserMenu