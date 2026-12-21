import { getPublishedPosts } from '@/lib/content'
import { getRandomQuote } from '@/data/quotesData'
import Main from './Main'

export default async function Page() {
  return <Main posts={getPublishedPosts()} quote={getRandomQuote()} />
}
