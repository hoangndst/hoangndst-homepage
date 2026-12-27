import SectionContainer from '@/components/SectionContainer'
import { PageBreadcrumbs, PageHeader } from '@/components/PageHeader'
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
        <PageBreadcrumbs>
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
        </PageBreadcrumbs>
        <PageHeader
          eyebrow="Kitchen log"
          title="Cooking"
          description="Meals made at home, kept with a date, rating, and a note when one matters."
        />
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
