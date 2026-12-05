import { GENDER_LABELS, capitalizeFirst } from './labels.js'

export function getPerfumeDetails(perfume) {
  return [
    GENDER_LABELS[perfume.gender] && capitalizeFirst(GENDER_LABELS[perfume.gender]),
    perfume.releaseYear,
    perfume.family.name,
  ].filter(Boolean)
}