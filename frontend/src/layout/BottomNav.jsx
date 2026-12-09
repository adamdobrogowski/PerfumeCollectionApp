import { Indicator, UnstyledButton } from '@mantine/core'
import { Link, useLocation } from 'react-router'
import { useMyProfile } from '../profiles/useProfile.js'
import AppIcon from './icons.jsx'
import { NAV_ITEMS, isPathActive } from './navItems.js'
import classes from './Nav.module.css'

function BottomNav() {
  const { pathname } = useLocation()
  const { data: myProfile } = useMyProfile()
  const pendingCount = myProfile?.pendingRequestsCount ?? 0
  const badgeLabel = pendingCount > 99 ? '99+' : pendingCount

  return (
    <nav className={classes.bottomNav} aria-label="Nawigacja główna">
      {NAV_ITEMS.map((item) => {
        const active = isPathActive(pathname, item.path)
        const showBadge = item.path === '/profile' && pendingCount > 0
        const itemLabel = showBadge ? `${item.label} (${pendingCount} oczekujących próśb)` : item.label

        return (
          <UnstyledButton
            key={item.path}
            component={Link}
            to={item.path}
            className={classes.tab}
            data-active={active || undefined}
            aria-current={active ? 'page' : undefined}
            aria-label={itemLabel}
          >
            <Indicator
              color="red"
              size={16}
              offset={2}
              label={badgeLabel}
              disabled={!showBadge}
            >
              <AppIcon name={item.icon} size={20} />
            </Indicator>
            <span>{item.label}</span>
          </UnstyledButton>
        )
      })}
    </nav>
  )
}

export default BottomNav