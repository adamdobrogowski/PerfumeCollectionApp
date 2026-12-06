import { Anchor, Box, Container } from '@mantine/core'
import { Link, Outlet } from 'react-router'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'
import BrandLogo from './BrandLogo.jsx'

function GuestLayout() {
  return (
    <Box mih="100vh">
      <Container size={READING_PAGE_WIDTH} component="header" py="md">
        <Anchor
          component={Link}
          to="/"
          underline="never"
          c="inherit"
          aria-label="PerfumeCollection, strona główna"
          style={{ display: 'inline-block' }}
        >
          <BrandLogo />
        </Anchor>
      </Container>
      <Box component="main">
        <Outlet />
      </Box>
    </Box>
  )
}

export default GuestLayout