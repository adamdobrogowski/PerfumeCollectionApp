import { Anchor, AppShell, Box, Indicator, Text, UnstyledButton } from '@mantine/core'
import { Link, useLocation } from 'react-router'
import { useMyProfile } from '../profiles/useProfile.js'
import AppIcon from './icons.jsx'
import BrandMark from './BrandMark.jsx'
import { NAV_GROUPS, isPathActive } from './navItems.js'
import classes from './Nav.module.css'

function SidebarNav() {
  const { pathname } = useLocation()
  const { data: myProfile } = useMyProfile()
  const pendingCount = myProfile?.pendingRequestsCount ?? 0
  const badgeLabel = pendingCount > 99 ? '99+' : pendingCount

  return (
    <AppShell.Navbar p={0} className={classes.navbar} aria-label="Nawigacja główna">
      <Anchor
        component={Link}
        to="/discover"
        underline="never"
        className={classes.brand}
        aria-label="PerfumeCollection, strona główna"
      >
        <BrandMark />
        <Box visibleFrom="lg" className={classes.brandText}>
          <span className={classes.brandName}>Perfume</span>
          <span className={classes.brandSub}>Collection</span>
        </Box>
      </Anchor>

      <div className={classes.groups}>
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className={classes.group}>
            <Text component="span" visibleFrom="lg" className={classes.groupLabel}>
              {group.label}
            </Text>
            {group.items.map((item) => {
              const active = isPathActive(pathname, item.path)
              const showBadge = item.path === '/profile' && pendingCount > 0
              const itemLabel = showBadge ? `${item.label} (${pendingCount} oczekujących próśb)` : item.label

              return (
                <UnstyledButton
                  key={item.path}
                  component={Link}
                  to={item.path}
                  className={classes.item}
                  data-active={active || undefined}
                  aria-current={active ? 'page' : undefined}
                  aria-label={itemLabel}
                  title={itemLabel}
                >
                  <Indicator
                    color="red"
                    size={16}
                    offset={2}
                    label={badgeLabel}
                    disabled={!showBadge}
                  >
                    <AppIcon name={item.icon} />
                  </Indicator>
                  <Text component="span" inherit visibleFrom="lg">
                    {item.label}
                  </Text>
                </UnstyledButton>
              )
            })}
          </div>
        ))}
      </div>
    </AppShell.Navbar>
  )
}

export default SidebarNav