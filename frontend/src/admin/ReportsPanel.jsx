import { Alert, Button, Skeleton, Stack, Text } from '@mantine/core'
import CardSection from '../perfume/CardSection.jsx'
import ConfirmModal from '../shared/ConfirmModal.jsx'
import { useConfirmation } from '../shared/useConfirmation.js'
import ReportCard from './ReportCard.jsx'
import { formatOpenReportCount } from './adminRules.js'
import { useAdminReports } from './useAdminReports.js'
import { useDeleteReportedContent } from './useDeleteReportedContent.js'
import { useDismissReport } from './useDismissReport.js'

const DISMISS_CONFIRMATION = {
  title: 'Odrzucić zgłoszenie?',
  message: 'Treść pozostanie bez zmian, a zgłoszenie zniknie z listy. Z poziomu aplikacji nie da się go potem przywrócić.',
  confirmLabel: 'Odrzuć',
  confirmColor: 'bronze',
}

function buildDeleteConfirmation(report) {
  const { target } = report
  const author = target.author.displayName ? `użytkownika ${target.author.displayName}` : 'użytkownika bez profilu'
  let message
  if (target.type === 'review') {
    message = `Recenzja ${author} do perfum „${target.perfume.name}” zostanie usunięta bezpowrotnie.`
  } else if (target.type === 'post') {
    message = `Post ${author} zostanie usunięty bezpowrotnie wraz z komentarzami, głosami i zdjęciami.`
  } else {
    message = `Komentarz ${author} zostanie usunięty bezpowrotnie.`
  }
  return {
    title: 'Usunąć zgłoszoną treść?',
    message: `${message} Zgłoszenia tej treści zostaną usunięte razem z nią, a autor nie zostanie o tym powiadomiony.`,
    confirmLabel: 'Usuń',
  }
}

function ReportsPanel() {
  const { data, isError, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useAdminReports()
  const dismiss = useDismissReport()
  const deleteContent = useDeleteReportedContent()
  const { ask, modalProps } = useConfirmation()
  const dismissingId = dismiss.isPending ? dismiss.variables : null
  const deletingId = deleteContent.isPending ? deleteContent.variables.reportId : null

  let hint
  let content

  if (!data && isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać zgłoszeń">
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
    const reports = data.pages.flatMap((page) => page.items)
    hint = formatOpenReportCount(data.pages[data.pages.length - 1].total)

    if (reports.length === 0) {
      content = (
        <Text size="sm" c="dimmed">
          Brak otwartych zgłoszeń.
        </Text>
      )
    } else {
      content = (
        <Stack gap="md">
          <Stack gap="sm">
            {reports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                dismissing={dismissingId === report.id}
                deleting={deletingId === report.id}
                onDismiss={() => ask(DISMISS_CONFIRMATION, () => dismiss.mutate(report.id))}
                onDelete={() =>
                  ask(buildDeleteConfirmation(report), () =>
                    deleteContent.mutate({ reportId: report.id, target: report.target }),
                  )
                }
              />
            ))}
          </Stack>
          {hasNextPage && (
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
      <CardSection title="Zgłoszenia" hint={hint}>
        {content}
      </CardSection>
      <ConfirmModal {...modalProps} />
    </>
  )
}

export default ReportsPanel