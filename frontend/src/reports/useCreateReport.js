import { notifications } from '@mantine/notifications'
import { useMutation } from '@tanstack/react-query'
import { createReport } from '../api/reports.js'

export function useCreateReport() {
  return useMutation({
    mutationFn: createReport,
    onSuccess: () =>
      notifications.show({ title: 'Zgłoszenie wysłane', message: 'Dziękujemy. Administrator sprawdzi tę treść.' }),
    onError: (error) =>
      notifications.show({ color: 'red', title: 'Nie udało się wysłać zgłoszenia', message: error.message }),
  })
}