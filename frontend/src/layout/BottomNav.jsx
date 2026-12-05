import { UnstyledButton } from '@mantine/core'
import { Link, useLocation } from 'react-router'
import AppIcon from './icons.jsx'
import { NAV_ITEMS, isPathActive } from './navItems.js'
import classes from './Nav.module.css'

function BottomNav() {
  const { pathname } = useLocation()

  return (
    <nav className={classes.bottomNav} aria-label="Nawigacja główna">
      {NAV_ITEMS.map((item) => {
        const active = isPathActive(pathname, item.path)
        return (
          <UnstyledButton
            key={item.path}
            component={Link}
            to={item.path}
            className={classes.tab}
            data-active={active || undefined}
            aria-current={active ? 'page' : undefined}
          >
            <AppIcon name={item.icon} size={20} />
            <span>{item.label}</span>
          </UnstyledButton>
        )
      })}
    </nav>
  )
}

export default BottomNav