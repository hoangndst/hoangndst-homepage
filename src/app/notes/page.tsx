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
  title: 'Notes',
})

export const revalidate = 60

async function loadNotes() {
  const databaseId = process.env.NOTION_DATABASE_ID
  if (!databaseId) {
    return { columns: [], rows: [], error: 'Notes are unavailable right now.' }
  }

  try {
    const { columns, rows } = await getNotionDatabaseTable(databaseId)
    return { columns, rows: sortNotionRowsByDate(columns, rows), error: null }
  } catch (error) {
    console.error('[notes] fetch failed:', error)
    return { columns: [], rows: [], error: 'Notes could not be loaded. Try again in a moment.' }
  }
}

export default async function NotesPage() {
  const { columns, rows, error } = await loadNotes()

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
                <BreadcrumbPage>Notes</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>
        <PageHeader
          eyebrow="Research library"
          title="Notes"
          description="Technical references and working notes on systems, infrastructure, and ideas in progress."
        />
        <NotionArchive
          columns={columns}
          rows={rows}
          error={error}
          retryHref="/notes"
          rowLinkPrefix="/notes"
          variant="notes"
        />
      </div>
    </SectionContainer>
  )
}
