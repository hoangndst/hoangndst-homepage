import type { Metadata } from 'next'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr'

import GithubCalendar from '@/components/Github'
import Image from '@/components/Image'
import Link from '@/components/Link'
import { PageBreadcrumbs, PageHeader } from '@/components/PageHeader'
import PostCoverPlaceholder from '@/components/PostCoverPlaceholder'
import SectionContainer from '@/components/SectionContainer'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import projectsData from '@/data/projectsData'
import { genPageMetadata } from 'app/seo'

export const metadata: Metadata = genPageMetadata({ title: 'Projects' })

const isGithubUrl = (url?: string) =>
  Boolean(url && /(^https?:\/\/)?(www\.)?github\.com\/.+/i.test(url))

function ProjectThumbnail({
  title,
  imgSrc,
  href,
  featured = false,
  priority = false,
}: {
  title: string
  imgSrc?: string
  href?: string
  featured?: boolean
  priority?: boolean
}) {
  const image = !imgSrc ? (
    <PostCoverPlaceholder className="aspect-video w-full" />
  ) : (
    <Image
      alt={`${title} project preview`}
      src={imgSrc}
      className="aspect-video w-full object-cover object-center outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      width={featured ? 960 : 640}
      height={featured ? 540 : 360}
      sizes={featured ? '(min-width: 768px) 440px, 100vw' : '(min-width: 768px) 192px, 100vw'}
      priority={priority}
    />
  )

  if (!href) return image

  return (
    <Link href={href} aria-label={`View project: ${title}`} className="block">
      {image}
    </Link>
  )
}

function ProjectActions({ title, href }: { title: string; href?: string }) {
  if (!href) return null

  return (
    <Button
      variant="outline"
      size="xs"
      className="mt-4"
      render={<Link href={href} target="_blank" aria-label={`View project: ${title}`} />}
    >
      View project
      <ArrowUpRightIcon />
    </Button>
  )
}

function ProjectWriteUp({ href }: { href?: string }) {
  if (!href) return null

  return (
    <Button
      variant="link"
      size="xs"
      className="text-muted-foreground h-6 px-0"
      render={<Link href={href} />}
    >
      Read write-up
      <ArrowUpRightIcon />
    </Button>
  )
}

function GithubBadge() {
  return (
    <Badge variant="outline">
      <Image
        src="/icons/github-mono.svg"
        alt=""
        width={12}
        height={12}
        className="size-3 dark:invert"
        aria-hidden="true"
      />
      GitHub
    </Badge>
  )
}

export default function Projects() {
  const [featuredProject, ...otherProjects] = projectsData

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
                <BreadcrumbPage>Projects</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </PageBreadcrumbs>

        <PageHeader
          eyebrow="Selected work"
          title="Projects"
          description="Software engineering, cloud infrastructure, AI, and notes from building things."
        />

        {featuredProject ? (
          <section aria-label="Featured project" className="pt-8">
            <Card className="py-0">
              <div className="grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                <div className="border-border/70 border-b md:border-b-0 md:border-r">
                  <ProjectThumbnail
                    title={featuredProject.title}
                    imgSrc={featuredProject.imgSrc}
                    href={featuredProject.href}
                    featured
                    priority
                  />
                </div>
                <div className="flex flex-col justify-between">
                  <CardHeader className="gap-3 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {isGithubUrl(featuredProject.href) ? <GithubBadge /> : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="font-heading text-balance text-xl font-semibold tracking-tight">
                        {featuredProject.href ? (
                          <Link
                            href={featuredProject.href}
                            className="hover:text-primary transition-colors"
                          >
                            {featuredProject.title.trim()}
                          </Link>
                        ) : (
                          featuredProject.title.trim()
                        )}
                      </h2>
                      <ProjectWriteUp href={featuredProject.blogHref} />
                    </div>
                    <CardDescription className="text-pretty text-sm leading-6">
                      {featuredProject.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4 pt-0">
                    <ProjectActions
                      title={featuredProject.title.trim()}
                      href={featuredProject.href}
                    />
                  </CardContent>
                </div>
              </div>
            </Card>
          </section>
        ) : null}

        <section aria-labelledby="other-projects" className="pt-10">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="other-projects" className="font-heading text-sm font-semibold">
              More work
            </h2>
            <span className="text-muted-foreground font-mono text-xs">
              {String(otherProjects.length).padStart(2, '0')}
            </span>
          </div>

          {otherProjects.length > 0 ? (
            <ul className="border-border/70 divide-border/70 divide-y border-y">
              {otherProjects.map((project, index) => {
                const title = project.title.trim()

                return (
                  <li key={title}>
                    <article className="grid gap-5 py-6 md:grid-cols-[2rem_minmax(0,1fr)_12rem] md:items-center">
                      <span className="text-muted-foreground font-mono text-xs">
                        {String(index + 2).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-heading text-balance text-lg font-semibold tracking-tight sm:text-xl">
                            {project.href ? (
                              <Link
                                href={project.href}
                                className="text-foreground hover:text-primary transition-colors"
                              >
                                {title}
                              </Link>
                            ) : (
                              title
                            )}
                          </h3>
                          <ProjectWriteUp href={project.blogHref} />
                          {isGithubUrl(project.href) ? <GithubBadge /> : null}
                        </div>
                        <p className="text-muted-foreground mt-2 max-w-2xl text-pretty text-sm leading-6">
                          {project.description}
                        </p>
                        <ProjectActions title={title} href={project.href} />
                      </div>
                      <div className="order-last md:order-none">
                        <ProjectThumbnail title={title} imgSrc={project.imgSrc} href={project.href} />
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Card>
              <CardContent className="py-8">
                <p className="font-heading text-sm font-semibold">No projects yet</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Project links will appear here when they are ready.
                </p>
              </CardContent>
            </Card>
          )}
        </section>

        <section aria-labelledby="github-activity" className="border-border/70 mt-12 border-t py-8">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <div>
              <h2 id="github-activity" className="font-heading text-sm font-semibold">
                GitHub activity
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                A small record of the work between releases.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              render={<Link href="https://github.com/hoangndst" target="_blank" />}
            >
              @hoangndst
            </Button>
          </div>
          <GithubCalendar username="hoangndst" />
        </section>
      </div>
    </SectionContainer>
  )
}
