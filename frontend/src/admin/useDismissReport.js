import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { dismissAdminReport } from '../api/admin.js'
import { ADMIN_REPORTS_KEY } from './useAdminReports.js'

export function useDismissReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reportId) => dismissAdminReport(reportId),
    onSuccess: () => notifications.show({ color: 'green', title: 'Zgłoszenie odrzucone', message: 'Treść pozostaje bez zmian.' }),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się odrzucić zgłoszenia', message: error.message }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ADMIN_REPORTS_KEY }),
  })
}