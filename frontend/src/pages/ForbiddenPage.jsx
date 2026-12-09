import { Button, Container, Stack } from '@mantine/core'
import { Link } from 'react-router'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'

function ForbiddenPage() {
  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <Stack gap="md" align="flex-start">
        <PageHeader title="Brak uprawnień" subtitle="Ta strona nie jest dostępna dla Ciebie." />
        <Button component={Link} to="/discover">
          Wróć do Odkrywaj
        </Button>
      </Stack>
    </Container>
  )
}

export default ForbiddenPage