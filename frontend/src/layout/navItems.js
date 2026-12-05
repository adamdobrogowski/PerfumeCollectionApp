export const NAV_GROUPS = [
  {
    label: 'Odkrywanie',
    items: [
      { label: 'Odkrywaj', path: '/discover', icon: 'compass' },
      { label: 'Katalog', path: '/catalog', icon: 'search' },
    ],
  },
  {
    label: 'Kolekcja',
    items: [{ label: 'Półka', path: '/shelf', icon: 'layers' }],
  },
  {
    label: 'Społeczność',
    items: [
      { label: 'Tablica', path: '/feed', icon: 'users' },
      { label: 'Profil', path: '/profile', icon: 'user' },
    ],
  },
]

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items)

export function isPathActive(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`)
}