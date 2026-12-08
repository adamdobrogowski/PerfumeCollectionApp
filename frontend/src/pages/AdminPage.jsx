import { Container, Tabs } from '@mantine/core'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'
import ReviewsPanel from '../admin/ReviewsPanel.jsx'
import UsersPanel from '../admin/UsersPanel.jsx'

function AdminPage() {
  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <PageHeader title="Panel administratora" subtitle="Zarządzanie kontami i moderacja treści." />
      <Tabs defaultValue="users" keepMounted={false}>
        <Tabs.List mb="lg">
          <Tabs.Tab value="users">Użytkownicy</Tabs.Tab>
          <Tabs.Tab value="reviews">Recenzje</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="users">
          <UsersPanel />
        </Tabs.Panel>
        <Tabs.Panel value="reviews">
          <ReviewsPanel />
        </Tabs.Panel>
      </Tabs>
    </Container>
  )
}

export default AdminPage