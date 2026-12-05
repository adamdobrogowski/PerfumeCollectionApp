export function countNotes(notes) {
  const sharedById = new Map()
  for (const layer of ['top', 'middle', 'base']) {
    for (const note of notes[layer] ?? []) {
      sharedById.set(note.generalNote.id, note.shared)
    }
  }
  return { total: sharedById.size, shared: [...sharedById.values()].filter(Boolean).length }
}

export function countAccords(accords) {
  return { total: accords.length, shared: accords.filter((accord) => accord.shared).length }
}