import { Button, Container, Stack } from '@mantine/core'
import { Link } from 'react-router'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'

function NotFoundPage() {
  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <Stack gap="md" align="flex-start">
        <PageHeader title="Nie znaleziono strony" subtitle="Taka strona nie istnieje albo została przeniesiona." />
        <Button component={Link} to="/">
          Wróć na stronę główną
        </Button>
      </Stack>
    </Container>
  )
}

export default NotFoundPage