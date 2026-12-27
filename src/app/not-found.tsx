import Link from '@/components/Link'
import { PageBreadcrumbs, PageHeader } from '@/components/PageHeader'
import SectionContainer from '@/components/SectionContainer'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export default function NotFound() {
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
                <BreadcrumbPage>Not found</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>

        <PageHeader
          eyebrow="Missing page"
          title="This page is not here"
          description="The address may have changed, or the page may never have existed."
        />

        <Card className="mt-8">
          <CardContent className="flex flex-col items-start gap-4 py-8">
            <p className="text-muted-foreground text-pretty text-sm leading-6">
              Continue from the homepage, or open Blog, Projects, or About.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button render={<Link href="/" />}>Back to homepage</Button>
              <Button variant="outline" render={<Link href="/blog" />}>
                Blog
              </Button>
              <Button variant="outline" render={<Link href="/projects" />}>
                Projects
              </Button>
              <Button variant="outline" render={<Link href="/about" />}>
                About
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </SectionContainer>
  )
}
