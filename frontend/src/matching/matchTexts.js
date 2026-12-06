export const MATCH_LEVELS = {
  very_close: {
    label: 'Bardzo bliski zamiennik',
    color: 'green',
    description: 'Profil zapachowy bardzo zbliżony do oryginału.',
  },
  close: {
    label: 'Bliski zamiennik',
    color: 'bronze',
    description: 'Wyraźnie zbliżony profil zapachowy.',
  },
  similar_direction: {
    label: 'Podobny kierunek',
    color: 'gray',
    description: 'Ten sam kierunek zapachowy, ale z widocznymi różnicami.',
  },
  loose: {
    label: 'Luźne podobieństwo',
    color: 'gray',
    variant: 'outline',
    description: 'Zapach tylko z grubsza podobny do oryginału. Traktuj to jako inspirację, a nie zamiennik.',
  },
}

export function getShelfBadges(shelf) {
  if (!shelf) {
    return []
  }
  const badges = []
  if (shelf.opinion === 'liked') {
    badges.push('Lubiane')
  }
  if (shelf.opinion === 'disliked') {
    badges.push('Nielubiane')
  }
  if (shelf.placement === 'collection') {
    badges.push('W kolekcji')
  }
  if (shelf.placement === 'wishlist') {
    badges.push('Na liście życzeń')
  }
  return badges
}