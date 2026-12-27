import { getPublishedPosts } from '@/lib/content'
import { getRandomQuote } from '@/data/quotesData'
import { getHomepageNews } from '@/lib/news'
import NewsBar from '@/components/NewsBar'
import Main from './Main'

export const revalidate = 60

export default async function Page() {
  const news = await getHomepageNews()

  return (
    <>
      {news ? <NewsBar item={news} /> : null}
      <Main posts={getPublishedPosts()} quote={getRandomQuote()} />
    </>
  )
}
