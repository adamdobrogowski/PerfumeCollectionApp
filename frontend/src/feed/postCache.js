import { profileKeys } from '../profiles/profileKeys.js'
import { feedKeys } from './feedKeys.js'

function mapInfinitePages(data, mapItems) {
  if (!data?.pages) {
    return data
  }
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: mapItems(page.items),
    })),
  }
}

export function updatePostInCache(queryClient, postId, updater) {
  const apply = (items) => items.map((item) => (item.id === postId ? updater(item) : item))

  queryClient.setQueriesData({ queryKey: feedKeys.lists() }, (data) => mapInfinitePages(data, apply))
  queryClient.setQueriesData({ queryKey: profileKeys.postsLists() }, (data) => mapInfinitePages(data, apply))
  queryClient.setQueryData(feedKeys.detail(postId), (post) => (post ? updater(post) : post))
}

export function removePostFromCache(queryClient, postId) {
  const filterOut = (items) => items.filter((item) => item.id !== postId)

  queryClient.setQueriesData({ queryKey: feedKeys.lists() }, (data) => mapInfinitePages(data, filterOut))
  queryClient.setQueriesData({ queryKey: profileKeys.postsLists() }, (data) => mapInfinitePages(data, filterOut))
  queryClient.removeQueries({ queryKey: feedKeys.detail(postId) })
}