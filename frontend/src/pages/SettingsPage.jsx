import { Container, Stack } from '@mantine/core'
import CardSection from '../perfume/CardSection.jsx'
import AppearanceSettings from '../settings/AppearanceSettings.jsx'
import ChangePasswordForm from '../settings/ChangePasswordForm.jsx'
import DeleteAccountSection from '../settings/DeleteAccountSection.jsx'
import PageHeader from '../shared/ui/PageHeader.jsx'

const SETTINGS_PAGE_WIDTH = 720

function SettingsPage() {
  return (
    <Container size={SETTINGS_PAGE_WIDTH} py="xl">
      <PageHeader title="Ustawienia konta" subtitle="Wygląd aplikacji, hasło i usunięcie konta." />
      <Stack gap="lg">
        <CardSection title="Wygląd i dostępność" hint="Rozmiar tekstu i motyw kolorystyczny.">
          <AppearanceSettings />
        </CardSection>
        <CardSection title="Zmiana hasła" hint="Po zmianie hasła pozostałe urządzenia zostaną wylogowane.">
          <ChangePasswordForm />
        </CardSection>
        <CardSection title="Usunięcie konta" hint="Tej operacji nie można cofnąć.">
          <DeleteAccountSection />
        </CardSection>
      </Stack>
    </Container>
  )
}

export default SettingsPage