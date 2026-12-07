import { Anchor, AppShell, Box, Container, Group } from '@mantine/core'
import { WIDE_PAGE_WIDTH } from '../shared/ui/pageWidth.js'
import { useMediaQuery } from '@mantine/hooks'
import { Link, Outlet, useLocation } from 'react-router'
import BottomNav from './BottomNav.jsx'
import BrandMark from './BrandMark.jsx'
import classes from './Nav.module.css'
import HeaderSearch from './HeaderSearch.jsx'
import SidebarNav from './SidebarNav.jsx'
import UserMenu from './UserMenu.jsx'

const HEADER_HEIGHT = 60
const FOOTER_HEIGHT = 68

function AppLayout() {
  const { pathname } = useLocation()
  const isMobile = useMediaQuery('(max-width: 47.99em)', false, { getInitialValueInEffect: false })

  return (
    <AppShell
      layout="alt"
      header={{ height: HEADER_HEIGHT }}
      navbar={{ width: { sm: 76, lg: 256 }, breakpoint: 'sm', collapsed: { mobile: true } }}
      footer={{ height: FOOTER_HEIGHT, collapsed: !isMobile }}
      padding="md"
    >
       <AppShell.Header className={classes.header}>
        <Box h="100%" px="md">
          <Container size={WIDE_PAGE_WIDTH} h="100%" px={{ base: 0, sm: 'md' }}>
            <Group h="100%" gap="md" wrap="nowrap" justify="space-between">
              <Group gap="md" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                <Anchor component={Link} to="/discover" hiddenFrom="sm" aria-label="PerfumeCollection, strona główna">
                  <BrandMark />
                </Anchor>
                {pathname !== '/catalog' && <HeaderSearch />}
              </Group>
              <UserMenu />
            </Group>
          </Container>
        </Box>
      </AppShell.Header>

      {!isMobile && <SidebarNav />}

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>

      {isMobile && (
        <AppShell.Footer>
          <BottomNav />
        </AppShell.Footer>
      )}
    </AppShell>
  )
}

export default AppLayout