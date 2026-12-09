import { useState } from 'react'
import { Alert, Button, Group, Select, Skeleton, Stack, Text } from '@mantine/core'
import CardSection from '../perfume/CardSection.jsx'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import ReviewItem from './ReviewItem.jsx'
import { DEFAULT_REVIEW_SORT, REVIEW_SORT_OPTIONS, formatReviewCount, reviewToForm } from './reviewRules.js'
import { useDeleteReview } from './useDeleteReview.js'
import { useReviews } from './useReviews.js'
import { useDeleteAdminReview } from '../admin/useDeleteAdminReview.js'
import { useCurrentUser } from '../auth/useCurrentUser.js'

const DELETE_CONFIRMATION = {
  title: 'Usunąć recenzję?',
  message: 'Twoja recenzja tych perfum zostanie usunięta bezpowrotnie.',
  confirmLabel: 'Usuń',
}

function buildAdminDeleteConfirmation(review) {
  return {
    title: 'Usunąć recenzję jako administrator?',
    message: `Recenzja użytkownika ${review.author.displayName} zostanie usunięta bezpowrotnie. Autor nie zostanie o tym powiadomiony.`,
    confirmLabel: 'Usuń',
  }
}

function ReviewSection({ perfumeId, onOpenForm }) {
  const [sort, setSort] = useState(DEFAULT_REVIEW_SORT)
  const { data, isError, error, refetch, isPlaceholderData, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useReviews(perfumeId, sort)
  const remove = useDeleteReview(perfumeId)
  const { data: currentUser } = useCurrentUser()
  const isAdmin = currentUser?.role === 'admin'
  const adminRemove = useDeleteAdminReview()
  const { ask, modalProps } = useConfirmation()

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
    const { myReview, total } = data.pages[0]
    const others = data.pages.flatMap((page) => page.items)
    const count = total + (myReview ? 1 : 0)
    const writeButton = !myReview && (
      <Button
        variant="default"
        size="xs"
        style={{ alignSelf: 'flex-start' }}
        onClick={() => onOpenForm(reviewToForm(null))}
      >
        Napisz recenzję
      </Button>
    )

    if (count === 0) {
      content = (
        <Stack gap="xs" align="flex-start">
          <Text size="sm" c="dimmed">
            Nikt jeszcze nie napisał recenzji tych perfum. Napisz pierwszą.
          </Text>
          {writeButton}
        </Stack>
      )
    } else {
      hint = formatReviewCount(count)
      content = (
        <Stack gap="md">
          {writeButton}
          {total >= 2 && (
            <Group gap="xs" wrap="nowrap">
              <Text size="sm" c="dimmed">
                Sortuj według:
              </Text>
              <Select
                aria-label="Sortuj recenzje według"
                size="xs"
                w={160}
                data={REVIEW_SORT_OPTIONS}
                value={sort}
                onChange={(next) => next !== null && setSort(next)}
                allowDeselect={false}
              />
            </Group>
          )}
          {myReview && (
            <ReviewItem
              review={myReview}
              own
              busy={remove.isPending}
              onEdit={() => onOpenForm(reviewToForm(myReview))}
              onDelete={() => ask(DELETE_CONFIRMATION, () => remove.mutate())}
            />
          )}
          <Stack gap="md" style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
            {others.map((review) => (
              <ReviewItem
                key={review.id}
                review={review}
                busy={adminRemove.isPending && adminRemove.variables === review.id}
                onAdminDelete={
                  isAdmin
                    ? () => ask(buildAdminDeleteConfirmation(review), () => adminRemove.mutate(review.id))
                    : undefined
                }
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
        {content}
      </CardSection>
      <ConfirmModal {...modalProps} />
    </>
  )
}

export default ReviewSection