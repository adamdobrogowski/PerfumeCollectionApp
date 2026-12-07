import { Alert, Button, Center, Loader, Modal, Paper, Stack, Text } from '@mantine/core'
import { formatDateTime } from './feedLabels.js'
import { usePostEdits } from './useFeed.js'

function PostEditsModal({ postId, opened, onClose }) {
  const { data, isPending, isError, error, refetch } = usePostEdits(postId, { enabled: opened })

  let content
  if (isError) {
    content = (
      <Alert color="red" title="Nie udało się pobrać historii edycji">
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
      <Center py="md">
        <Loader size="sm" />
      </Center>
    )
  } else if (data.items.length === 0) {
    content = (
      <Text size="sm" c="dimmed">
        Brak zapisanych poprzednich wersji tego posta.
      </Text>
    )
  } else {
    content = (
      <Stack gap="sm">
        {data.items.map((edit) => (
          <Paper key={edit.id} withBorder p="sm" radius="sm">
            <Stack gap={4}>
              <Text size="xs" c="dimmed">
                Wersja sprzed {formatDateTime(edit.editedAt)}
              </Text>
              <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {edit.body}
              </Text>
            </Stack>
          </Paper>
        ))}
      </Stack>
    )
  }

  return (
    <Modal opened={opened} onClose={onClose} title="Historia edycji posta" size="lg">
      {content}
    </Modal>
  )
}

export default PostEditsModal