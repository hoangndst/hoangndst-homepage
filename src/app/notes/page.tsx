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
        <div className="pb-8 pt-6">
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
        </div>
        <header className="pb-6">
          <p className="text-muted-foreground mb-3 font-mono text-xs uppercase tracking-[0.18em]">
            Research library
          </p>
          <h1 className="font-heading text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Notes
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-pretty text-base leading-7">
            Technical references and working notes on systems, infrastructure, and ideas in
            progress.
          </p>
        </header>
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
