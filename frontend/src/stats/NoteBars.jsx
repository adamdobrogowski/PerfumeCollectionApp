    import { Box, Button, Collapse, Group, SegmentedControl, Stack, Text, Tooltip } from '@mantine/core'    
    import { useState } from 'react'
    import { Link } from 'react-router'
    import { getDisplayName } from '../shared/perfume/names.js'
    import classes from './NoteBars.module.css'
    import StatBar from './StatBar.jsx'

    const MODES = [
    { value: 'collection', label: 'W kolekcji' },
    { value: 'liked', label: 'Lubiane' },
    ]

    const COLLAPSED_COUNT = 5

    const MODE_VIEWS = {
    collection: {
        caption: 'Nuty, które występują w największej liczbie perfum z Twojej kolekcji.',
        color: 'var(--mantine-primary-color-filled)',
        emptyNoPerfumes: 'Dodaj perfumy do kolekcji, a pokażemy, jakie nuty w niej przeważają.',
    },
    liked: {
        caption: 'Punkty to suma ocen Twoich Lubianych perfum, które mają daną nutę.',
        color: 'var(--mantine-primary-color-filled)',
        emptyNoPerfumes: 'Oznacz perfumy jako Lubiane, a pokażemy, jakie nuty lubisz najbardziej.',
    },
    }

    function formatCollectionAmount(count) {
    return count === 1 ? 'w 1 perfumie' : `w ${count} perfumach`
    }

    function formatLikedAmount(score) {
    return `${score} pkt`
    }

    function NoteBars({ collectionTotal, likedTotal, frequentNotes, favouriteNotes }) {
        const [mode, setMode] = useState('collection')
        const [showAll, setShowAll] = useState(false)
        const view = MODE_VIEWS[mode]
        const isCollection = mode === 'collection'

        const items = isCollection
            ? frequentNotes.map((item) => ({
                note: item.generalNote,
                amount: item.perfumeCount,
                label: formatCollectionAmount(item.perfumeCount),
            }))
            : favouriteNotes.map((item) => ({
                note: item.generalNote,
                amount: item.score,
                label: formatLikedAmount(item.score),
            }))

        const total = isCollection ? collectionTotal : likedTotal
        const maxAmount = Math.max(...items.map((item) => item.amount), 1)
        const alwaysVisibleItems = items.slice(0, COLLAPSED_COUNT)
        const extraItems = items.slice(COLLAPSED_COUNT)

        function renderRow({ note, amount, label }) {
            const { main, other } = getDisplayName(note)
            const fullName = other ? `${main} · ${other}` : main
            return (
                <Tooltip
                    key={note.id}
                    label={`Pokaż w katalogu perfumy z nutą „${fullName}”`}
                    openDelay={300}
                    position="top-start"
                    withArrow
                >
                    <Box component={Link} to={`/catalog?notes=${note.id}`} className={classes.row}>
                        <Group justify="space-between" wrap="nowrap" gap="xs">
                            <Text size="sm" truncate>
                                {main}
                                {other && (
                                    <Text span size="xs" c="dimmed">
                                        {' · '}
                                        {other}
                                    </Text>
                                )}
                            </Text>
                            <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
                                {label}
                            </Text>
                        </Group>
                        <StatBar value={amount / maxAmount} color={view.color} />
                    </Box>
                </Tooltip>
            )
        }

        return (
            <Stack gap="sm">
            <SegmentedControl fullWidth size="xs" data={MODES} value={mode} onChange={setMode} />
            <Text size="xs" c="dimmed">
                {view.caption}
            </Text>

            {items.length === 0 ? (
                <Text size="sm" c="dimmed">
                {total === 0 ? view.emptyNoPerfumes : 'Brak danych o nutach dla tych perfum.'}
                </Text>
            ) : (
                <Stack gap={2} key={mode}>
                {alwaysVisibleItems.map(renderRow)}
                {extraItems.length > 0 && (
                    <>
                    <Collapse expanded={showAll}>
                        <Stack gap={2}>{extraItems.map(renderRow)}</Stack>
                    </Collapse>
                    <Button
                        variant="subtle"
                        size="compact-xs"
                        aria-expanded={showAll}
                        onClick={() => setShowAll((value) => !value)}
                        style={{ alignSelf: 'flex-start' }}
                    >
                        {showAll ? 'Pokaż mniej' : `Pokaż wszystkie (${items.length})`}
                    </Button>
                    </>
                )}
                </Stack>
            )}
            </Stack>
        )
    }

    export default NoteBars