export const DEFAULT_OPTIONS = {
  hideKnown: true,
  excludeSameBrand: false,
  genders: [],
  brandIds: [],
  notes: { include: [], exclude: [] },
  accords: { include: [], exclude: [] },
}

export function countActiveFilters(options) {
  return [
    options.genders,
    options.brandIds,
    options.notes.include,
    options.notes.exclude,
    options.accords.include,
    options.accords.exclude,
  ].filter((list) => list.length > 0).length
}

function toNoteConditions(ids) {
  return ids.map((id) => ({ kind: 'general', id }))
}

export function buildMatchRequest(options) {
  return {
    hideKnown: options.hideKnown,
    excludeSameBrand: options.excludeSameBrand,
    genders: options.genders,
    brandIds: options.brandIds,
    notes: {
      include: toNoteConditions(options.notes.include),
      exclude: toNoteConditions(options.notes.exclude),
    },
    accords: options.accords,
  }
}