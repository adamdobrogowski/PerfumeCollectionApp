import { Badge, Group, Text, Title } from '@mantine/core'
import classes from './ShelfSectionHeader.module.css'

function ShelfSectionHeader({ section, count }) {
  const accentStyle = section.accent ? { '--shelf-accent': `var(--mantine-color-${section.accent}-filled)` } : undefined

  return (
    <div className={classes.sticky}>
      <div className={classes.bar} style={accentStyle}>
        <Group gap="sm" align="baseline" wrap="nowrap">
          <Title order={2} fz="1.35rem" lh={1.2}>
            {section.title}
          </Title>
          <Badge variant="light" color="gray" size="lg">
            {count}
          </Badge>
        </Group>
        <Text size="sm" c="dimmed" visibleFrom="sm">
          {section.description}
        </Text>
      </div>
    </div>
  )
}

export default ShelfSectionHeader