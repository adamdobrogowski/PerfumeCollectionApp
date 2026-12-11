import { Anchor, Badge, Button, Group, Paper, Spoiler, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import { POST_KIND_COLORS, POST_KIND_LABELS, formatDateTime } from '../feed/feedLabels.js'
import { REPORT_REASON_LABELS, REPORT_TARGET_LABELS } from '../reports/reportRules.js'
import ReviewStars from '../reviews/ReviewStars.jsx'

function ReportCard({ report, dismissing, deleting, onDismiss, onDelete }) {
  const { target } = report
  const busy = dismissing || deleting
  const link =
    target.type === 'review'
      ? { to: `/perfumes/${target.perfume.id}`, label: 'Przejdź do perfum' }
      : { to: `/posts/${target.postId}`, label: 'Otwórz post' }

  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="center" gap="xs">
          <Badge variant="light" color="red" tt="none" fw={500}>
            {REPORT_REASON_LABELS[report.reason] ?? report.reason}
          </Badge>
          <Text size="xs" c="dimmed">
            {formatDateTime(report.createdAt)}
          </Text>
        </Group>
        <Text size="xs" c="dimmed">
          Zgłosił: {report.reporter.displayName ?? 'użytkownik bez profilu'}
        </Text>
        {report.details && (
          <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            Opis zgłaszającego: {report.details}
          </Text>
        )}

        <Paper p="sm" radius="sm" bg="var(--mantine-color-default-hover)">
          <Stack gap="xs">
            <Group gap="xs" align="center">
              <Badge variant="outline" color="gray" tt="none" fw={400}>
                {REPORT_TARGET_LABELS[target.type]}
              </Badge>
              {target.type === 'review' && <ReviewStars rating={target.rating} />}
              {target.type === 'post' && (
                <Badge variant="light" color={POST_KIND_COLORS[target.kind] ?? 'gray'} tt="none" fw={500}>
                  {POST_KIND_LABELS[target.kind] ?? target.kind}
                </Badge>
              )}
            </Group>
            {target.type === 'review' && (
              <Text size="sm" fw={500} style={{ overflowWrap: 'anywhere' }}>
                {target.perfume.brand} · {target.perfume.name}
              </Text>
            )}
            <Spoiler maxHeight={96} showLabel="Pokaż całość" hideLabel="Zwiń">
              <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {target.body}
              </Text>
            </Spoiler>
            <Group gap="xs">
              {target.author.displayName ? (
                <Text size="xs" c="dimmed">
                  Autor: {target.author.displayName}
                </Text>
              ) : (
                <Text size="xs" c="dimmed" fs="italic">
                  Autor: brak profilu
                </Text>
              )}
              {target.author.isBlocked && (
                <Badge variant="light" color="red" tt="none" fw={400}>
                  Zablokowany
                </Badge>
              )}
            </Group>
          </Stack>
        </Paper>

        <Group justify="space-between" align="center" gap="xs">
          <Anchor component={Link} to={link.to} size="sm">
            {link.label}
          </Anchor>
          <Group gap="xs">
            <Button variant="default" size="xs" loading={dismissing} disabled={busy && !dismissing} onClick={onDismiss}>
              Odrzuć zgłoszenie
            </Button>
            <Button
              variant="outline"
              color="red"
              size="xs"
              loading={deleting}
              disabled={busy && !deleting}
              onClick={onDelete}
            >
              Usuń treść
            </Button>
          </Group>
        </Group>
      </Stack>
    </Paper>
  )
}

export default ReportCard