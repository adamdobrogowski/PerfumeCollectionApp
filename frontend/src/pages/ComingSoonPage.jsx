import { Container } from '@mantine/core'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'

function ComingSoonPage({ title }) {
  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <PageHeader title={title} subtitle="Ta sekcja jest w przygotowaniu." />
    </Container>
  )
}

export default ComingSoonPage