import DocumentsComponent from '@/components/Documents'
import { genPageMetadata } from 'app/seo'
import { PageBreadcrumbs, PageHeader } from '@/components/PageHeader'
import SectionContainer from '@/components/SectionContainer'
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

export const metadata: Metadata = genPageMetadata({ title: 'Documents' })

export default function Documents() {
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
                <BreadcrumbPage>Documents</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>
        <PageHeader
          eyebrow="Archive"
          title="Documents"
          description="Browse and download shared documents."
        />
        <div className="py-8">
          <DocumentsComponent />
        </div>
      </div>
    </SectionContainer>
  )
}
