import { useEffect, useState } from 'react'
import {
  Alert,
  Anchor,
  Breadcrumbs,
  Button,
  Container,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import AccordBars from '../perfume/AccordBars.jsx'
import CardSection from '../perfume/CardSection.jsx'
import { parseId } from '../catalog/filters/filters.js'
import NotesPyramid from '../perfume/NotesPyramid.jsx'
import PerfumeHeader from '../perfume/PerfumeHeader.jsx'
import { usePerfume } from '../perfume/usePerfume.js'
import { READING_PAGE_WIDTH } from '../shared/ui/pageWidth.js'
import ShelfActions from '../shelf/ShelfActions.jsx'
import NoteSection from '../notes/NoteSection.jsx'
import ReviewSection from '../reviews/ReviewSection.jsx'
import ReviewFormModal from '../reviews/ReviewFormModal.jsx'

function PerfumeSkeleton() {
  return (
    <Stack gap="lg">
      <Skeleton height={230} radius="md" />
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Skeleton height={260} radius="md" />
        <Skeleton height={260} radius="md" />
      </SimpleGrid>
    </Stack>
  )
}

function PerfumeContent({ perfume }) {
  const [reviewForm, setReviewForm] = useState(null)

  return (
    <Stack gap="lg">
      <PerfumeHeader
        perfume={perfume}
        actions={
          <Stack gap="xs" align="flex-start">
            <ShelfActions perfumeId={perfume.id} />
            <Button component={Link} to={`/perfumes/${perfume.id}/matches`} variant="light" size="xs">
              Znajdź zamienniki
            </Button>
          </Stack>
        }
      />
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <CardSection title="Piramida nut" hint="Nazwa główna to nuta ogólna, obok dokładniejsze nuty.">
          <NotesPyramid notes={perfume.notes} />
        </CardSection>
        <CardSection title="Akordy" hint="Od najbardziej wyczuwalnego. Długość paska pokazuje tylko kolejność.">
          <AccordBars accords={perfume.accords} />
        </CardSection>
      </SimpleGrid>
      <NoteSection perfumeId={perfume.id} onUseAsReview={setReviewForm} />
      <ReviewSection perfumeId={perfume.id} onOpenForm={setReviewForm} />
      {reviewForm && (
        <ReviewFormModal perfumeId={perfume.id} {...reviewForm} onClose={() => setReviewForm(null)} />
      )}
    </Stack>
  )
}

function PerfumePage() {
  const { id: rawId } = useParams()
  const id = parseId(rawId ?? null)
  const location = useLocation()
  const navigate = useNavigate()
  const { data, isPending, isError, error, refetch } = usePerfume(id)

  useEffect(() => {
    if (!data) {
      return undefined
    }
    const previousTitle = document.title
    document.title = `${data.name} · ${data.brand.name} | PerfumeCollection`
    return () => {
      document.title = previousTitle
    }
  }, [data])

  function handleBack() {
    if (location.key === 'default') {
      navigate('/catalog')
    } else {
      navigate(-1)
    }
  }

  let content
  if (id === null || (isError && error.status === 404)) {
    content = <Title order={3}>Nie znaleziono perfum</Title>
  } else if (isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać karty perfum">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (isPending) {
    content = <PerfumeSkeleton />
  } else {
    content = <PerfumeContent key={data.id} perfume={data} />
  }

  return (
    <Container size={READING_PAGE_WIDTH} py="xl">
      <Stack gap="md">
        <Group gap="sm">
          <Button variant="subtle" size="compact-sm" ml={-8} onClick={handleBack}>
            ← Wróć
          </Button>
          {data && (
            <Breadcrumbs separator="›">
              <Anchor component={Link} to="/catalog" size="sm">
                Katalog
              </Anchor>
              <Anchor component={Link} to={`/catalog?brand=${data.brand.id}`} size="sm">
                {data.brand.name}
              </Anchor>
              <Text size="sm" c="dimmed">
                {data.name}
              </Text>
            </Breadcrumbs>
          )}
        </Group>
        {content}
      </Stack>
    </Container>
  )
}

export default PerfumePage