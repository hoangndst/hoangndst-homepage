import SectionContainer from '@/components/SectionContainer'
import { PageBreadcrumbs } from '@/components/PageHeader'
import NoteContent, { NoteLoadError } from '@/components/NoteContent'
import { getNotionNoteByPageId } from '@/lib/notion'
import { genPageMetadata } from 'app/seo'
import type { Metadata } from 'next'
import { cache } from 'react'
import Link from 'next/link'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

type PageProps = {
  params: Promise<{ pageId: string }>
}

export const revalidate = 60

const loadNote = cache(async (pageId: string) => {
  try {
    return { note: await getNotionNoteByPageId(pageId), error: null }
  } catch (error) {
    console.error('[notes/detail] fetch failed:', error)
    return { note: null, error: 'This note could not be loaded. Try again in a moment.' }
  }
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { pageId } = await params
  const { note } = await loadNote(pageId)
  return genPageMetadata({ title: note?.title || 'Note' })
}

export default async function NoteDetailPage({ params }: PageProps) {
  const { pageId } = await params
  const { note, error } = await loadNote(pageId)
  const title = note?.title || 'Note'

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
                <BreadcrumbLink render={<Link href="/notes" />}>Notes</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>
        <div className="py-1">
          {note ? (
            <NoteContent note={note} kind="note" />
          ) : (
            <NoteLoadError
              message={error || 'This note is unavailable.'}
              retryHref={`/notes/${pageId}`}
            />
          )}
        </div>
      </div>
    </SectionContainer>
  )
}
