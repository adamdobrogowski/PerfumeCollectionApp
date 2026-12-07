import { Group, Text, Title } from '@mantine/core'

function PageHeader({ title, subtitle, actions }) {
  return (
    <Group justify="space-between" align="flex-end" gap="md" mb="lg">
      <div>
        <Title order={1} fz={{ base: '1.5rem', sm: '2rem' }}>
          {title}
        </Title>
        {subtitle && (
          <Text c="dimmed" size="sm" mt={4}>
            {subtitle}
          </Text>
        )}
      </div>
      {actions}
    </Group>
  )
}

export default PageHeader