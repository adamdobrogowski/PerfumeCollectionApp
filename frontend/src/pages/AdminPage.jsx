import { Container, Tabs } from '@mantine/core'
import { useSearchParams } from 'react-router'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'
import ReviewsPanel from '../admin/ReviewsPanel.jsx'
import UsersPanel from '../admin/UsersPanel.jsx'
import ReportsPanel from '../admin/ReportsPanel.jsx'

const ADMIN_TABS = ['users', 'reviews', 'reports']

function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const activeTab = ADMIN_TABS.includes(requestedTab) ? requestedTab : 'users'

  function handleTabChange(value) {
    if (value) {
      setSearchParams({ tab: value }, { replace: true })
    }
  }

  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <PageHeader title="Panel administratora" subtitle="Zarządzanie kontami i moderacja treści." />
      <Tabs value={activeTab} onChange={handleTabChange} keepMounted={false}>
        <Tabs.List mb="lg">
          <Tabs.Tab value="users">Użytkownicy</Tabs.Tab>
          <Tabs.Tab value="reviews">Recenzje</Tabs.Tab>
          <Tabs.Tab value="reports">Zgłoszenia</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="users">
          <UsersPanel />
        </Tabs.Panel>
        <Tabs.Panel value="reviews">
          <ReviewsPanel />
        </Tabs.Panel>
        <Tabs.Panel value="reports">
          <ReportsPanel />
        </Tabs.Panel>
      </Tabs>
    </Container>
  )
}

export default AdminPage