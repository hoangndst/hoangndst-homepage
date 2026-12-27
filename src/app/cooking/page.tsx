import SectionContainer from '@/components/SectionContainer'
import NotionArchive from '@/components/NotionArchive'
import { sortNotionRowsByDate } from '@/lib/notionArchive'
import { getNotionDatabaseTable } from '@/lib/notionTable'
import { genPageMetadata } from 'app/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export const metadata: Metadata = genPageMetadata({
  title: 'Cooking',
})

export const revalidate = 60

async function loadDishes() {
  const databaseId = process.env.NOTION_COOKING_DATABASE_ID
  if (!databaseId) {
    return { columns: [], rows: [], error: 'Cooking notes are unavailable right now.' }
  }

  try {
    const { columns, rows } = await getNotionDatabaseTable(databaseId)
    return { columns, rows: sortNotionRowsByDate(columns, rows), error: null }
  } catch (error) {
    console.error('[cooking] fetch failed:', error)
    return {
      columns: [],
      rows: [],
      error: 'Cooking notes could not be loaded. Try again in a moment.',
    }
  }
}

export default async function CookingPage() {
  const { columns, rows, error } = await loadDishes()

  return (
    <SectionContainer>
      <div className="mx-auto w-full sm:max-w-[768px]">
        <div className="pb-8 pt-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Cooking</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <header className="pb-6">
          <p className="text-muted-foreground mb-3 font-mono text-xs uppercase tracking-[0.18em]">
            Kitchen log
          </p>
          <h1 className="font-heading text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Cooking
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-pretty text-base leading-7">
            Meals made at home, kept with a date, rating, and a note when one matters.
          </p>
        </header>
        <NotionArchive
          columns={columns}
          rows={rows}
          error={error}
          retryHref="/cooking"
          rowLinkPrefix="/cooking"
          variant="cooking"
        />
      </div>
    </SectionContainer>
  )
}
