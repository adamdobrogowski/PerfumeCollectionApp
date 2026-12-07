import { Paper } from '@mantine/core'

function StickyBar({ children }) {
  return (
    <Paper
      withBorder
      p="sm"
      shadow="md"
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 10,
        backdropFilter: 'blur(10px)',
        backgroundColor: 'color-mix(in srgb, var(--mantine-color-default) 92%, transparent)',
      }}
    >
      {children}
    </Paper>
  )
}

export default StickyBar