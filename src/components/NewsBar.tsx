import Link from '@/components/Link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { HomepageNewsItem } from '@/lib/news'

export default function NewsBar({ item }: { item: HomepageNewsItem }) {
  return (
    <div className="border-border/70 bg-background border-b">
      <div className="mx-auto flex w-full items-center gap-3 px-4 py-2 sm:max-w-[768px]">
        <Badge>News</Badge>
        <p className="text-foreground min-w-0 flex-1 text-pretty text-sm leading-6">{item.title}</p>
        {item.url ? (
          <Button
            variant="link"
            size="sm"
            className="shrink-0 px-0"
            render={<Link href={item.url} />}
          >
            Read
          </Button>
        ) : null}
      </div>
    </div>
  )
}
