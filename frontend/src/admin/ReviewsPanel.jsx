import { useState } from 'react'
import { Alert, Button, Skeleton, Stack, Text, TextInput } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import AppIcon from '../layout/icons.jsx'
import CardSection from '../perfume/CardSection.jsx'
import { formatReviewCount } from '../reviews/reviewRules.js'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import AdminReviewCard from './AdminReviewCard.jsx'
import { USER_SEARCH_MAX_LENGTH } from './adminRules.js'
import { useAdminReviews } from './useAdminReviews.js'
import { useDeleteAdminReview } from './useDeleteAdminReview.js'

function buildDeleteConfirmation(review) {
  const author = review.author.displayName ? `użytkownika ${review.author.displayName}` : 'użytkownika bez profilu'
  return {
    title: 'Usunąć recenzję?',
    message: `Recenzja ${author} do perfum „${review.perfume.name}” zostanie usunięta bezpowrotnie. Autor nie zostanie o tym powiadomiony.`,
    confirmLabel: 'Usuń',
  }
}

function ReviewsPanel() {
  const [text, setText] = useState('')
  const [debouncedText] = useDebouncedValue(text, 400)
  const phrase = debouncedText.trim()
  const { data, isError, error, refetch, isPlaceholderData, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useAdminReviews({ phrase })
  const deleteReview = useDeleteAdminReview()
  const { ask, modalProps } = useConfirmation()
  const pendingReviewId = deleteReview.isPending ? deleteReview.variables : null

  let hint
  let content

  if (!data && isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać recenzji">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error.message}</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            Spróbuj ponownie
          </Button>
        </Stack>
      </Alert>
    )
  } else if (!data) {
    content = <Skeleton height={96} radius="md" />
  } else {
    const reviews = data.pages.flatMap((page) => page.items)
    hint = formatReviewCount(data.pages[data.pages.length - 1].total)

    if (reviews.length === 0) {
      content = (
        <Text size="sm" c="dimmed">
          Brak recenzji spełniających kryteria.
        </Text>
      )
    } else {
      content = (
        <Stack gap="md">
          <Stack gap="sm" style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
            {reviews.map((review) => (
              <AdminReviewCard
                key={review.id}
                review={review}
                busy={pendingReviewId === review.id}
                onDelete={() => ask(buildDeleteConfirmation(review), () => deleteReview.mutate(review.id))}
              />
            ))}
          </Stack>
          {hasNextPage && !isPlaceholderData && (
            <Button variant="default" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>
              Pokaż więcej
            </Button>
          )}
        </Stack>
      )
    }
  }

  return (
    <>
      <CardSection title="Recenzje" hint={hint}>
        <Stack gap="md">
          <TextInput
            leftSection={<AppIcon name="search" size={16} />}
            placeholder="Szukaj po nicku autora"
            aria-label="Szukaj recenzji po nicku autora"
            maxLength={USER_SEARCH_MAX_LENGTH}
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
          />
          {content}
        </Stack>
      </CardSection>
      <ConfirmModal {...modalProps} />
    </>
  )
}

export default ReviewsPanel