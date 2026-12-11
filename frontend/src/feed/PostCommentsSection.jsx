import { useState } from 'react'
import { Alert, Button, Divider, Group, Loader, Paper, Stack, Text, Textarea } from '@mantine/core'
import { Link } from 'react-router'
import { ApiError } from '../api/client.js'
import ReportButton from '../reports/ReportButton.jsx'
import { COMMENT_BODY_MAX_LENGTH, formatDateTime } from './feedLabels.js'
import {
  useCreateComment,
  useDeleteComment,
  useEditComment,
  usePostComments,
} from './usePostComments.js'

function CommentRow({ comment, postId, currentUserId, isAdmin }) {
  const [editing, setEditing] = useState(false)
  const [editBody, setEditBody] = useState(comment.body)
  const [editError, setEditError] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const editMutation = useEditComment(postId)
  const deleteMutation = useDeleteComment(postId)

  const isOwn = currentUserId !== null && comment.author.id === currentUserId
  const canDelete = isOwn || isAdmin
  const canReport = !isOwn && !isAdmin

  function startEditing() {
    setEditBody(comment.body)
    setEditError(null)
    setConfirmDelete(false)
    setEditing(true)
  }

  async function handleSaveEdit(event) {
    event.preventDefault()
    const trimmed = editBody.trim()
    if (trimmed.length === 0) {
      setEditError('Treść komentarza nie może być pusta.')
      return
    }
    setEditError(null)
    try {
      await editMutation.mutateAsync({ commentId: comment.id, body: trimmed })
      setEditing(false)
    } catch (error) {
      if (error instanceof ApiError && error.fields?.body) {
        setEditError(error.fields.body)
      }
    }
  }

  return (
    <Paper withBorder p="xs" radius="sm">
      <Stack gap={6}>
        <Group justify="space-between" align="center" gap="xs">
          <Group gap={6}>
            <Text
              component={Link}
              to={`/profiles/${comment.author.id}`}
              size="xs"
              fw={600}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {comment.author.displayName}
            </Text>
            <Text size="xs" c="dimmed">
              · {formatDateTime(comment.createdAt)}
              {comment.editedAt ? ' (edytowany)' : ''}
            </Text>
          </Group>
          {canReport && !editing && (
            <ReportButton targetType="comment" targetId={comment.id} size="compact-xs" />
          )}
        </Group>

        {editing ? (
          <form onSubmit={handleSaveEdit}>
            <Stack gap="xs">
              <Textarea
                aria-label="Edytuj komentarz"
                autosize
                minRows={2}
                maxRows={6}
                maxLength={COMMENT_BODY_MAX_LENGTH}
                value={editBody}
                onChange={(event) => {
                  setEditBody(event.currentTarget.value)
                  if (editError) {
                    setEditError(null)
                  }
                }}
                error={editError}
              />
              <Group gap="xs">
                <Button type="submit" size="compact-xs" loading={editMutation.isPending}>
                  Zapisz
                </Button>
                <Button
                  size="compact-xs"
                  variant="default"
                  disabled={editMutation.isPending}
                  onClick={() => setEditing(false)}
                >
                  Anuluj
                </Button>
              </Group>
            </Stack>
          </form>
        ) : (
          <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {comment.body}
          </Text>
        )}

        {!editing && (isOwn || canDelete) && (
          <Group gap="xs">
            {isOwn && (
              <Button size="compact-xs" variant="default" onClick={startEditing}>
                Edytuj
              </Button>
            )}
            {canDelete && !confirmDelete && (
              <Button
                size="compact-xs"
                variant="outline"
                color="red"
                onClick={() => setConfirmDelete(true)}
              >
                Usuń
              </Button>
            )}
            {canDelete && confirmDelete && (
              <Group gap={6}>
                <Text size="xs" c="red">
                  Usunąć komentarz?
                </Text>
                <Button
                  size="compact-xs"
                  color="red"
                  loading={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(comment.id)}
                >
                  Tak, usuń
                </Button>
                <Button
                  size="compact-xs"
                  variant="default"
                  disabled={deleteMutation.isPending}
                  onClick={() => setConfirmDelete(false)}
                >
                  Anuluj
                </Button>
              </Group>
            )}
          </Group>
        )}
      </Stack>
    </Paper>
  )
}

function PostCommentsSection({ postId, currentUserId, isAdmin }) {
  const [newBody, setNewBody] = useState('')
  const [newError, setNewError] = useState(null)

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = usePostComments(postId, { enabled: true })
  const createMutation = useCreateComment(postId)

  const comments = data?.pages.flatMap((page) => page.items) ?? []

  async function handleAddComment(event) {
    event.preventDefault()
    const trimmed = newBody.trim()
    if (trimmed.length === 0) {
      setNewError('Treść komentarza nie może być pusta.')
      return
    }
    setNewError(null)
    try {
      await createMutation.mutateAsync(trimmed)
      setNewBody('')
    } catch (err) {
      if (err instanceof ApiError && err.fields?.body) {
        setNewError(err.fields.body)
      }
    }
  }

  return (
    <Stack gap="sm" pt="xs">
      <Divider />

      {isError && (
        <Alert color="red" py="xs">
          <Group justify="space-between" gap="xs">
            <Text size="xs">{error.message}</Text>
            <Button size="compact-xs" variant="default" onClick={() => refetch()}>
              Ponów
            </Button>
          </Group>
        </Alert>
      )}

      {isPending && (
        <Group gap="xs" py="xs">
          <Loader size="xs" />
          <Text size="xs" c="dimmed">
            Wczytuję komentarze…
          </Text>
        </Group>
      )}

      {!isPending && !isError && comments.length === 0 && (
        <Text size="xs" c="dimmed">
          Brak komentarzy. Napisz pierwszy komentarz pod tym wpisem.
        </Text>
      )}

      {comments.length > 0 && (
        <Stack gap="xs">
          {comments.map((comment) => (
            <CommentRow
              key={comment.id}
              comment={comment}
              postId={postId}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
            />
          ))}
        </Stack>
      )}

      {hasNextPage && (
        <Button
          size="xs"
          variant="default"
          loading={isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          Załaduj starsze komentarze
        </Button>
      )}

      <form onSubmit={handleAddComment}>
        <Stack gap="xs">
          <Textarea
            aria-label="Dodaj komentarz"
            placeholder="Napisz komentarz…"
            autosize
            minRows={2}
            maxRows={5}
            maxLength={COMMENT_BODY_MAX_LENGTH}
            value={newBody}
            onChange={(event) => {
              setNewBody(event.currentTarget.value)
              if (newError) {
                setNewError(null)
              }
            }}
            error={newError}
          />
          <Group justify="space-between" align="center">
            <Text size="xs" c="dimmed">
              {Array.from(newBody.trim()).length}/{COMMENT_BODY_MAX_LENGTH} znaków
            </Text>
            <Button type="submit" size="xs" loading={createMutation.isPending}>
              Dodaj komentarz
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  )
}

export default PostCommentsSection