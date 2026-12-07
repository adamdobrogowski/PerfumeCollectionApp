import { Paper, Text } from '@mantine/core'

function StatCard({ label, value, hint }) {
  return (
    <Paper withBorder p="md">
      <Text size="xs" c="dimmed" fw={500}>
        {label}
      </Text>
      <Text component="div" ff="heading" fz="1.65rem" fw={700} lh={1.2} mt={4}>
        {value}
      </Text>
      {hint && (
        <Text size="xs" c="dimmed" mt={4}>
          {hint}
        </Text>
      )}
    </Paper>
  )
}

export default StatCard