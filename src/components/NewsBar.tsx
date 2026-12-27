import Link from '@/components/Link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { HomepageNewsItem } from '@/lib/news'

export default function NewsBar({ item }: { item: HomepageNewsItem }) {
  return (
    <aside aria-label="Site news" className="border-border/60 -mx-4 border-t px-4">
      <div className="mx-auto flex w-full items-center gap-2 py-2 sm:max-w-[768px] sm:gap-3">
        <Badge>News</Badge>
        {item.url ? (
          <Link
            href={item.url}
            className="text-foreground hover:text-primary line-clamp-2 min-w-0 flex-1 text-pretty text-sm leading-5 transition-colors sm:leading-6"
          >
            {item.title}
          </Link>
        ) : (
          <p className="text-foreground line-clamp-2 min-w-0 flex-1 text-pretty text-sm leading-5 sm:leading-6">
            {item.title}
          </p>
        )}
        {item.url ? (
          <Button
            variant="link"
            size="sm"
            className="min-h-11 shrink-0 px-0 sm:min-h-0"
            render={<Link href={item.url} />}
          >
            Read
          </Button>
        ) : null}
      </div>
    </aside>
  )
}
