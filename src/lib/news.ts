import 'server-only'

import { isFullDatabase, isFullPage } from '@notionhq/client'
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints'
import { unstable_cache } from 'next/cache'

import { getDataSourceIdFromDatabase, getNotionClient } from '@/lib/notion'

export type HomepageNewsItem = {
  title: string
  url: string | null
}

const titleFromPage = (page: PageObjectResponse) => {
  const property = page.properties['Title']
  if (property?.type !== 'title') return ''
  return property.title
    .map((item) => item.plain_text || '')
    .join('')
    .trim()
}

const urlFromPage = (page: PageObjectResponse) => {
  const property = page.properties['URL']
  if (property?.type !== 'url') return null
  return property.url?.trim() || null
}

const expiresOnOrAfterToday = (page: PageObjectResponse) => {
  const property = page.properties['Expires']
  if (property?.type !== 'date' || !property.date?.start) return true
  const expires = property.date.start.slice(0, 10)
  const today = new Date().toISOString().slice(0, 10)
  return expires >= today
}

async function fetchHomepageNews(): Promise<HomepageNewsItem | null> {
  const databaseId = process.env.NOTION_NEWS_DATABASE_ID
  if (!databaseId || !process.env.NOTION_API_KEY) return null

  try {
    const notionClient = getNotionClient()
    const database = await notionClient.databases.retrieve({ database_id: databaseId })
    if (!isFullDatabase(database)) return null

    const dataSourceId = getDataSourceIdFromDatabase(database)
    const response = await notionClient.dataSources.query({
      data_source_id: dataSourceId,
      page_size: 10,
      filter: {
        property: 'Published',
        checkbox: { equals: true },
      },
      sorts: [{ timestamp: 'last_edited_time', direction: 'descending' }],
    })

    for (const result of response.results) {
      if (result.object !== 'page' || !isFullPage(result)) continue
      if (!expiresOnOrAfterToday(result)) continue
      const title = titleFromPage(result)
      if (!title) continue
      return { title, url: urlFromPage(result) }
    }

    return null
  } catch (error) {
    console.error('[news] fetch failed:', error)
    return null
  }
}

export const getHomepageNews = unstable_cache(fetchHomepageNews, ['homepage-news'], {
  revalidate: 60,
})
