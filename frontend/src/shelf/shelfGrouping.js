const collator = new Intl.Collator('pl')

export const GROUPINGS = {
  family: { label: 'Rodziny' },
  brand: { label: 'Marki' },
}

export const DEFAULT_GROUPING = 'family'

export function groupItems(items, groupingId) {
  const isFamily = groupingId === 'family'
  const groups = new Map()
  for (const item of items) {
    const source = isFamily ? item.perfume.family : item.perfume.brand
    if (!groups.has(source.id)) {
      groups.set(source.id, {
        key: `${groupingId}-${source.id}`,
        name: source.name,
        familyId: isFamily ? source.id : null,
        items: [],
      })
    }
    groups.get(source.id).items.push(item)
  }

  const result = [...groups.values()]
  if (isFamily) {
    result.sort((a, b) => b.items.length - a.items.length || collator.compare(a.name, b.name))
  } else {
    result.sort((a, b) => collator.compare(a.name, b.name))
  }
  return result
}