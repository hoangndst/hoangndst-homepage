import SectionContainer from '@/components/SectionContainer'
import NotionArchive from '@/components/NotionArchive'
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

export default function NotesPage() {
  return (
    <SectionContainer>
      <div className="mx-auto w-full sm:max-w-[768px]">
        <div className="pb-8 pt-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Home</Link>
                </BreadcrumbLink>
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
        <NotionArchive apiPath="/api/notes" rowLinkPrefix="/notes" variant="notes" />
      </div>
    </SectionContainer>
  )
}
