import type { Metadata } from 'next'
import NextLink from 'next/link'
import { genPageMetadata } from 'app/seo'

import CalEmbed from '@/components/CalEmbed'
import { PageBreadcrumbs, PageHeader } from '@/components/PageHeader'
import SectionContainer from '@/components/SectionContainer'
import { Card } from '@/components/ui/card'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export const metadata: Metadata = genPageMetadata({ title: 'Meeting' })

export default function MeetingPage() {
  return (
    <SectionContainer>
      <div className="mx-auto w-full sm:max-w-[768px]">
        <PageBreadcrumbs>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<NextLink href="/" />}>Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Meeting</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>

        <PageHeader
          eyebrow="Open calendar"
          title="Book a conversation"
          description="Choose a time to chat."
        />

        <Card className="mt-8 py-0">
          <CalEmbed />
        </Card>
      </div>
    </SectionContainer>
  )
}
