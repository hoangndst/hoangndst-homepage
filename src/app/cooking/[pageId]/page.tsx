import SectionContainer from '@/components/SectionContainer'
import { PageBreadcrumbs } from '@/components/PageHeader'
import NoteContent, { NoteLoadError } from '@/components/NoteContent'
import { getNotionCookingNoteByPageId } from '@/lib/notion'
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

const loadDish = cache(async (pageId: string) => {
  try {
    return { note: await getNotionCookingNoteByPageId(pageId), error: null }
  } catch (error) {
    console.error('[cooking/detail] fetch failed:', error)
    return { note: null, error: 'This dish could not be loaded. Try again in a moment.' }
  }
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { pageId } = await params
  const { note } = await loadDish(pageId)
  return genPageMetadata({ title: note?.title || 'Dish' })
}

export default async function CookingDetailPage({ params }: PageProps) {
  const { pageId } = await params
  const { note, error } = await loadDish(pageId)
  const title = note?.title || 'Dish'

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
                <BreadcrumbLink render={<Link href="/cooking" />}>Cooking</BreadcrumbLink>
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
            <NoteContent note={note} kind="dish" />
          ) : (
            <NoteLoadError
              message={error || 'This dish is unavailable.'}
              retryHref={`/cooking/${pageId}`}
            />
          )}
        </div>
      </div>
    </SectionContainer>
  )
}
