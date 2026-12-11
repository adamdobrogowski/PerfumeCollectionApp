import { useState } from 'react'
import { Badge, Button, Group, Modal, Paper, Stack, Text, Textarea } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { Link, useMatch, useNavigate } from 'react-router'
import { ApiError } from '../api/client.js'
import {
  POST_BODY_MAX_LENGTH,
  POST_KIND_COLORS,
  POST_KIND_LABELS,
  formatDateTime,
} from './feedLabels.js'
import PostCommentsSection from './PostCommentsSection.jsx'
import PostEditsModal from './PostEditsModal.jsx'
import { useDeletePost, useEditPost, useVotePost } from './usePostMutations.js'
import PostImageGallery from './PostImageGallery.jsx'
import ReportButton from '../reports/ReportButton.jsx'

function PostCard({ post, currentUserId = null, isAdmin = false, defaultCommentsOpen = false, onDeleted = null}) {
  const [editing, setEditing] = useState(false)
  const [editBody, setEditBody] = useState(post.body)
  const [editError, setEditError] = useState(null)
  const [editsModalOpen, setEditsModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(defaultCommentsOpen)

  const editMutation = useEditPost()
  const deleteMutation = useDeletePost()
  const voteMutation = useVotePost()

  const navigate = useNavigate()
  const isPostPage = useMatch('/posts/:postId') !== null

  const isOwn = currentUserId !== null && post.author.id === currentUserId
  const canDelete = isOwn || isAdmin

  function handleCardClick(event) {
    if (isPostPage || editing || !event.currentTarget.contains(event.target)) {
      return
    }
    if (event.target.closest('a, button, input, textarea, select, img, [data-no-card-click]')) {
      return
    }
    if (window.getSelection()?.toString()) {
      return
    }
    navigate(`/posts/${post.id}`)
  }

  function handleVote(targetValue) {
    const nextValue = post.myVote === targetValue ? null : targetValue
    voteMutation.mutate({ postId: post.id, value: nextValue })
  }

  function handleStartEdit() {
    setEditBody(post.body)
    setEditError(null)
    setEditing(true)
  }

  async function handleCopyLink() {
    const url = `${window.location.origin}/posts/${post.id}`
    try {
      await navigator.clipboard.writeText(url)
      notifications.show({ color: 'teal', message: 'Skopiowano link do wpisu.' })
    } catch {
      notifications.show({ color: 'red', message: 'Nie udało się skopiować linku.' })
    }
  }

  async function handleSaveEdit(event) {
    event.preventDefault()
    const trimmed = editBody.trim()
    if (trimmed.length === 0) {
      setEditError('Treść posta nie może być pusta.')
      return
    }
    setEditError(null)
    try {
      await editMutation.mutateAsync({ postId: post.id, body: trimmed })
      setEditing(false)
    } catch (error) {
      if (error instanceof ApiError && error.fields?.body) {
        setEditError(error.fields.body)
      }
    }
  }

  async function handleConfirmDelete() {
    try {
      await deleteMutation.mutateAsync(post.id)
      setDeleteModalOpen(false)
      onDeleted?.()
    } catch {
      // Błąd obsługuje powiadomienie z useDeletePost.
    }
  }

  return (
    <Paper
      withBorder
      p="md"
      radius="md"
      style={{
        ...(isOwn ? { borderColor: 'var(--mantine-color-bronze-filled)' } : {}),
        ...(isPostPage ? {} : { cursor: 'pointer' }),
      }}
      onClick={handleCardClick}
    >
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start" gap="xs">
          <Group gap={6} wrap="wrap">
            <Text
              component={Link}
              to={`/profiles/${post.author.id}`}
              size="sm"
              fw={600}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {post.author.displayName}
            </Text>
            <Text
              component={Link}
              to={`/posts/${post.id}`}
              size="xs"
              c="dimmed"
              style={{ textDecoration: 'none' }}
            >
              · {formatDateTime(post.createdAt)}
            </Text>
            {post.editedAt && (
              <Button
                variant="subtle"
                size="compact-xs"
                color="gray"
                onClick={() => setEditsModalOpen(true)}
              >
                edytowany (historia)
              </Button>
            )}
          </Group>

          <Group gap="xs" wrap="nowrap">
            <Badge
              variant="light"
              color={POST_KIND_COLORS[post.kind] ?? 'gray'}
              tt="none"
              fw={500}
            >
              {POST_KIND_LABELS[post.kind] ?? post.kind}
            </Badge>
            {!isOwn && !isAdmin && <ReportButton targetType="post" targetId={post.id} size="compact-xs" />}
          </Group>
        </Group>

        {post.perfumes.length > 0 && (
          <Group gap={6}>
            {post.perfumes.map((perfume) => (
              <Badge
                key={perfume.id}
                component={Link}
                to={`/perfumes/${perfume.id}`}
                variant="outline"
                color="gray"
                tt="none"
                fw={400}
                style={{ cursor: 'pointer', textDecoration: 'none' }}
              >
                {perfume.brand.name} — {perfume.name}
              </Badge>
            ))}
          </Group>
        )}

        {editing ? (
          <form onSubmit={handleSaveEdit}>
            <Stack gap="xs">
              <Textarea
                aria-label="Edytuj treść posta"
                autosize
                minRows={3}
                maxRows={10}
                maxLength={POST_BODY_MAX_LENGTH}
                value={editBody}
                onChange={(event) => {
                  setEditBody(event.currentTarget.value)
                  if (editError) {
                    setEditError(null)
                  }
                }}
                error={editError}
              />
              <Group justify="space-between" align="center">
                <Text size="xs" c="dimmed">
                  {Array.from(editBody.trim()).length}/{POST_BODY_MAX_LENGTH} znaków
                </Text>
                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="default"
                    disabled={editMutation.isPending}
                    onClick={() => setEditing(false)}
                  >
                    Anuluj
                  </Button>
                  <Button type="submit" size="xs" loading={editMutation.isPending}>
                    Zapisz zmiany
                  </Button>
                </Group>
              </Group>
            </Stack>
          </form>
        ) : (
          <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {post.body}
          </Text>
        )}
        
        <PostImageGallery images={post.images} />

        <Group justify="space-between" align="center" gap="xs" wrap="wrap">
          <Group gap="xs">
            <Group gap={4}>
              <Button
                size="compact-xs"
                variant={post.myVote === 1 ? 'filled' : 'default'}
                aria-label="Głos w górę"
                disabled={voteMutation.isPending}
                onClick={() => handleVote(1)}
              >
                ▲
              </Button>
              <Text size="sm" fw={600} miw={24} ta="center">
                {post.score}
              </Text>
              <Button
                size="compact-xs"
                variant={post.myVote === -1 ? 'filled' : 'default'}
                color={post.myVote === -1 ? 'red' : undefined}
                aria-label="Głos w dół"
                disabled={voteMutation.isPending}
                onClick={() => handleVote(-1)}
              >
                ▼
              </Button>
            </Group>

            <Button
              size="compact-xs"
              variant={commentsOpen ? 'light' : 'default'}
              onClick={() => setCommentsOpen((prev) => !prev)}
            >
              Komentarze ({post.commentCount})
            </Button>

            <Button size="compact-xs" variant="default" color="gray" onClick={handleCopyLink} >
              Kopiuj link
            </Button>
          </Group>

          {!editing && (isOwn || canDelete) && (
            <Group gap="xs">
              {isOwn && (
                <Button size="compact-xs" variant="default" onClick={handleStartEdit}>
                  Edytuj
                </Button>
              )}
              {canDelete && (
                <Button
                  size="compact-xs"
                  variant="subtle"
                  color="red"
                  onClick={() => setDeleteModalOpen(true)}
                >
                  Usuń
                </Button>
              )}
            </Group>
          )}
        </Group>

        {commentsOpen && (
          <div data-no-card-click>
            <PostCommentsSection
              postId={post.id}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
            />
          </div>
        )}
      </Stack>

      <PostEditsModal
        postId={post.id}
        opened={editsModalOpen}
        onClose={() => setEditsModalOpen(false)}
      />

      <Modal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Usunąć ten post?"
        size="sm"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Wpis wraz ze wszystkimi komentarzami, głosami i historią edycji zostanie trwale usunięty.
          </Text>
          <Group justify="flex-end" gap="xs">
            <Button
              variant="default"
              disabled={deleteMutation.isPending}
              onClick={() => setDeleteModalOpen(false)}
            >
              Anuluj
            </Button>
            <Button color="red" loading={deleteMutation.isPending} onClick={handleConfirmDelete}>
              Usuń post
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Paper>
  )
}

export default PostCard