import Link from '@/components/Link'
import { slug } from 'github-slugger'
import { genPageMetadata } from 'app/seo'
import { PageBreadcrumbs, PageHeader } from '@/components/PageHeader'
import SectionContainer from '@/components/SectionContainer'
import { getTagCounts } from '@/lib/content'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr'
import NextLink from 'next/link'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export const metadata: Metadata = genPageMetadata({
  title: 'Tags',
  description: 'Things I blog about',
})

export default async function Page() {
  const tagCounts = getTagCounts()
  const sortedTags = Object.entries(tagCounts).sort(([, countA], [, countB]) => countB - countA)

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
                <BreadcrumbPage>Tags</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>

        <PageHeader
          eyebrow="Index"
          title="Tags"
          description="The subjects behind the notes."
        />

        {sortedTags.length > 0 ? (
          <ul className="border-border/70 divide-border/70 divide-y border-y">
            {sortedTags.map(([tag, count], index) => (
              <li key={tag}>
                <Link
                  href={`/tags/${slug(tag)}`}
                  className="group flex min-h-16 items-center gap-4 py-4"
                  aria-label={`View ${count} ${count === 1 ? 'post' : 'posts'} tagged ${tag}`}
                >
                  <span className="text-muted-foreground w-8 shrink-0 font-mono text-xs">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-foreground min-w-0 flex-1 truncate text-base font-medium">
                    #{tag}
                  </span>
                  <Badge variant="secondary" className="shrink-0">
                    {count} {count === 1 ? 'post' : 'posts'}
                  </Badge>
                  <ArrowUpRightIcon
                    aria-hidden="true"
                    className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Card className="mt-8">
            <CardContent className="py-8">
              <p className="font-heading text-sm font-semibold">No tags yet</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Tags will appear here when posts are published.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </SectionContainer>
  )
}
