import { GENDER_LABELS } from '../shared/perfume/labels.js'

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

const ACCORD_STRENGTHS = ['dominant', 'clear', 'background']

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isIdList(value) {
  return Array.isArray(value) && value.every((id) => Number.isInteger(id) && id > 0)
}

function isAccordConditionList(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isObject(item) &&
        Number.isInteger(item.accordId) &&
        item.accordId > 0 &&
        ACCORD_STRENGTHS.includes(item.strength),
    )
  )
}

export function isValidMatchOptions(value) {
  return (
    isObject(value) &&
    typeof value.hideKnown === 'boolean' &&
    typeof value.excludeSameBrand === 'boolean' &&
    Array.isArray(value.genders) &&
    value.genders.every((gender) => Object.hasOwn(GENDER_LABELS, gender)) &&
    isIdList(value.brandIds) &&
    isObject(value.notes) &&
    isIdList(value.notes.include) &&
    isIdList(value.notes.exclude) &&
    isObject(value.accords) &&
    isAccordConditionList(value.accords.include) &&
    isAccordConditionList(value.accords.exclude)
  )
}

export function deserializeMatchOptions(text) {
  try {
    const parsed = JSON.parse(text)
    return isValidMatchOptions(parsed) ? parsed : DEFAULT_OPTIONS
  } catch {
    return DEFAULT_OPTIONS
  }
}