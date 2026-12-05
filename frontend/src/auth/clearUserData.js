import { CURRENT_USER_KEY } from './useCurrentUser.js'

// Usuwa z pamięci podręcznej dane poprzedniego użytkownika (półka, rekomendacje, notatki itd.).
export function clearUserData(queryClient) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== CURRENT_USER_KEY[0] })
}