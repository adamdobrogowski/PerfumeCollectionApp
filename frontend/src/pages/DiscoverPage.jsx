import { useMemo, useState } from 'react'
import { Alert, Button, Chip, Container, Group, Input, SimpleGrid, Skeleton, Stack, Text } from '@mantine/core'
import { Link, useNavigate } from 'react-router'
import DiscoverHero from '../discover/DiscoverHero.jsx'
import DiscoverSection from '../discover/DiscoverSection.jsx'
import { getSectionAnchorId, scrollToSection } from '../discover/sections.js'
import { useDiscover } from '../discover/useDiscover.js'
import { GENDER_LABELS, capitalizeFirst } from '../shared/perfume/labels.js'
import PageHeader from '../shared/ui/PageHeader.jsx'
import { WIDE_PAGE_WIDTH } from '../shared/ui/pageWidth.js'

const GENDER_OPTIONS = Object.entries(GENDER_LABELS).map(([value, label]) => ({
  value,
  label: capitalizeFirst(label),
}))

function DiscoverPage() {
  const { data, isPending, isError, error, refetch, isFetching } = useDiscover()
  const navigate = useNavigate()
  const [genders, setGenders] = useState([])

  const sections = useMemo(() => {
    if (!data) {
      return []
    }
    return data.sections
      .map((section) => ({
        ...section,
        perfumes: genders.length === 0 ? section.perfumes : section.perfumes.filter((perfume) => genders.includes(perfume.gender)),
      }))
      .filter((section) => section.perfumes.length > 0)
  }, [data, genders])

  const hero = sections.length > 0 ? { section: sections[0], perfume: sections[0].perfumes[0] } : null

  const gridSections = useMemo(() => {
    if (sections.length === 0) {
      return []
    }
    const heroId = sections[0].perfumes[0].perfumeId
    return sections
      .map((section) => ({ ...section, perfumes: section.perfumes.filter((perfume) => perfume.perfumeId !== heroId) }))
      .filter((section) => section.perfumes.length > 0)
  }, [sections])

  function handleSurprise() {
    const allPerfumes = sections.flatMap((section) => section.perfumes)
    const pick = allPerfumes[Math.floor(Math.random() * allPerfumes.length)]
    navigate(`/perfumes/${pick.perfumeId}`)
  }

  let content
  if (isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać rekomendacji">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (isPending) {
    content = (
      <Stack gap="md">
        <Text c="dimmed">Przygotowujemy rekomendacje dla Ciebie…</Text>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, xl: 4 }} spacing="md">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} height={130} radius="md" />
          ))}
        </SimpleGrid>
      </Stack>
    )
  } else if (data.sections.length === 0) {
    content = (
      <Stack gap="xs" align="flex-start">
        <Text fw={500}>
          {data.likedTotal === 0 ? 'Nie mamy jeszcze z czego przygotować rekomendacji' : 'Nie mamy teraz nowych propozycji'}
        </Text>
        <Text size="sm" c="dimmed">
          {data.likedTotal === 0
            ? 'Oznacz perfumy, które lubisz, a pojawią się tutaj propozycje podobnych zapachów.'
            : 'Dodaj więcej Lubianych perfum, a przygotujemy kolejne propozycje.'}
        </Text>
        <Button component={Link} to="/catalog" variant="light">
          Przejrzyj katalog
        </Button>
      </Stack>
    )
  } else {
    content = (
      <Stack gap="lg">
        <Group gap="xl" align="flex-start">
          <Input.Wrapper label="Płeć" description="Brak zaznaczenia oznacza wszystkie">
            <Chip.Group multiple value={genders} onChange={setGenders}>
              <Group gap="xs" mt={4}>
                {GENDER_OPTIONS.map((option) => (
                  <Chip key={option.value} value={option.value}>
                    {option.label}
                  </Chip>
                ))}
              </Group>
            </Chip.Group>
          </Input.Wrapper>

          {gridSections.length > 1 && (
            <Input.Wrapper
              label="Twoje obszary"
              description="Kliknij, aby przejść do sekcji"
              style={{ flex: 1, minWidth: 260 }}
            >
              <Group gap="xs" mt={4}>
                {gridSections.map((section) => (
                  <Button
                    key={getSectionAnchorId(section)}
                    variant="light"
                    size="compact-sm"
                    h={28}
                    onClick={() => scrollToSection(getSectionAnchorId(section))}
                  >
                    {section.clusterName ?? 'Twoje zapachy'}
                  </Button>
                ))}
              </Group>
            </Input.Wrapper>
          )}
        </Group>

        {hero === null ? (
          <Stack gap="xs" align="flex-start">
            <Text fw={500}>Brak propozycji dla wybranej płci</Text>
            <Button variant="light" onClick={() => setGenders([])}>
              Pokaż wszystkie
            </Button>
          </Stack>
        ) : (
          <>
            <DiscoverHero section={hero.section} perfume={hero.perfume} onSurprise={handleSurprise} />
            <Stack gap="xl" style={{ opacity: isFetching ? 0.6 : 1 }}>
              {gridSections.map((section) => (
                <DiscoverSection key={getSectionAnchorId(section)} section={section} anchorId={getSectionAnchorId(section)} />
              ))}
            </Stack>
          </>
        )}
      </Stack>
    )
  }

  return (
    <Container size={WIDE_PAGE_WIDTH} py="xl">
      <PageHeader title="Odkrywaj" subtitle="Propozycje perfum na podstawie tych, które lubisz." />
      {content}
    </Container>
  )
}

export default DiscoverPage