import { Box, Button, Container, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import PerfumeCover from '../shared/perfume/PerfumeCover.jsx'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'

const FEATURES = [
  {
    title: 'Kolekcja i lista życzeń',
    text: 'Zapisuj perfumy, które masz i które chcesz mieć, oraz oznaczaj te, które lubisz albo nie.',
  },
  {
    title: 'Rekomendacje według zapachu',
    text: 'Podpowiadamy perfumy najbliższe temu, co lubisz, i szukamy zamienników dla Twoich ulubionych.',
  },
  {
    title: 'Ostrzeżenie przed zakupem w ciemno',
    text: 'Zanim dodasz perfumy do listy życzeń, sprawdzimy, czy pasują do Twojego gustu.',
  },
]

function WelcomePage() {
  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <Stack gap="xl">
        <Paper
          withBorder
          radius="lg"
          p={{ base: 'lg', sm: 40 }}
          style={{
            background:
              'linear-gradient(135deg, var(--mantine-color-default) 0%, color-mix(in srgb, var(--mantine-primary-color-filled) 12%, var(--mantine-color-default)) 100%)',
          }}
        >
          <Group justify="space-between" align="center" wrap="nowrap" gap="xl">
            <Stack gap="md" align="flex-start" style={{ flex: 1, minWidth: 0 }}>
              <Text className="app-brand">Wirtualna półka perfum</Text>
              <Title order={1} fz={{ base: '1.9rem', sm: '2.6rem' }} lh={1.15}>
                Twoja wirtualna kolekcja perfum
              </Title>
              <Text c="dimmed" maw={520}>
                Zbieraj perfumy, które znasz, a my podpowiemy kolejne, dopasowane do Twojego gustu.
              </Text>
              <Group gap="sm" mt="xs">
                <Button component={Link} to="/register" size="md">
                  Załóż konto
                </Button>
                <Button component={Link} to="/login" size="md" variant="default">
                  Zaloguj się
                </Button>
              </Group>
            </Stack>
            <Box visibleFrom="sm">
              <PerfumeCover familyId={102} width={140} height={178} />
            </Box>
          </Group>
        </Paper>

        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {FEATURES.map((feature) => (
            <Paper key={feature.title} withBorder p="lg">
              <Stack gap="xs">
                <Title order={3} fz="1.05rem">
                  {feature.title}
                </Title>
                <Text size="sm" c="dimmed">
                  {feature.text}
                </Text>
              </Stack>
            </Paper>
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  )
}

export default WelcomePage