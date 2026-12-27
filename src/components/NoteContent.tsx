import { type ReactElement } from 'react'
import Image from '@/components/Image'
import Link from '@/components/Link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import Youtube from '@/components/Youtube'
import { Mermaid } from '@/components/Mermaid'
import { HighlightedCode } from '@/components/content/HighlightedCode'
import { MathMarkup } from '@/components/content/MathMarkup'
import { splitMath } from '@/lib/math'
import type { NoteBlock, NotionNotePayload, NoteTextSpan } from '@/lib/notion'

const textClassByAnnotation = (span: NoteTextSpan) => {
  const classes: string[] = []
  if (span.annotations.bold) classes.push('font-semibold')
  if (span.annotations.italic) classes.push('italic')
  if (span.annotations.strikethrough) classes.push('line-through')
  if (span.annotations.underline) classes.push('underline')
  if (span.annotations.color.includes('gray') || span.annotations.color.includes('brown'))
    classes.push('text-muted-foreground')
  return classes.join(' ')
}

const renderSpanContent = (span: NoteTextSpan) => {
  if (span.math) return <MathMarkup expression={span.text} />
  if (span.annotations.code) return <code>{span.text}</code>

  const parts = splitMath(span.text)
  if (parts.length === 1 && parts[0].type === 'text') return span.text

  return parts.map((part, index) =>
    part.type === 'math' ? (
      <MathMarkup key={`${part.value}-${index}`} expression={part.value} display={part.display} />
    ) : (
      <span key={`${part.value}-${index}`}>{part.value}</span>
    )
  )
}

const RichText = ({ spans }: { spans: NoteTextSpan[] }) => {
  if (spans.length === 0) return null
  return (
    <>
      {spans.map((span, index) =>
        span.href ? (
          <Link
            key={`${span.text}-${index}`}
            href={span.href}
            className={`text-foreground break-all [overflow-wrap:anywhere] hover:underline ${textClassByAnnotation(span)}`}
          >
            {renderSpanContent(span)}
          </Link>
        ) : (
          <span key={`${span.text}-${index}`} className={textClassByAnnotation(span)}>
            {renderSpanContent(span)}
          </span>
        )
      )}
    </>
  )
}

const blockPlainText = (block: NoteBlock) => block.richText.map((span) => span.text).join('')

const formatDate = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

const isYoutubeUrl = (rawUrl: string) => {
  try {
    const { hostname } = new URL(rawUrl)
    return hostname.includes('youtube.com') || hostname.includes('youtu.be')
  } catch {
    return false
  }
}

const normalizePossibleUrl = (value: string) => {
  const trimmed = value.trim().replace(/[),.;!?]+$/g, '')
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  if (
    trimmed.startsWith('www.') ||
    trimmed.startsWith('youtu.be/') ||
    trimmed.startsWith('youtube.com/')
  ) {
    return `https://${trimmed.replace(/^https?:\/\//, '')}`
  }
  return ''
}

const collectUrlsFromRichText = (spans: NoteTextSpan[]) => {
  const direct = spans
    .map((span) => normalizePossibleUrl(span.href || span.text || ''))
    .filter(Boolean)

  const fromText = spans.flatMap((span) => {
    const matches = span.text.match(/((https?:\/\/|www\.)[^\s<>"']+)/gi) || []
    return matches.map((m) => normalizePossibleUrl(m)).filter(Boolean)
  })

  return [...new Set([...direct, ...fromText])]
}

const extractYoutubeUrlFromBlock = (block: NoteBlock) => {
  const candidates = [
    normalizePossibleUrl(block.url || ''),
    ...collectUrlsFromRichText(block.richText),
  ].filter(Boolean)

  const youtube = candidates.find((candidate) => isYoutubeUrl(candidate))
  if (!youtube) return null

  try {
    return new URL(youtube).toString()
  } catch {
    return null
  }
}

const BlockRenderer = ({ block }: { block: NoteBlock }) => {
  switch (block.type) {
    case 'heading_1':
      return (
        <h2>
          <RichText spans={block.richText} />
        </h2>
      )
    case 'heading_2':
      return (
        <h3>
          <RichText spans={block.richText} />
        </h3>
      )
    case 'heading_3':
      return (
        <h4>
          <RichText spans={block.richText} />
        </h4>
      )
    case 'quote':
      return (
        <blockquote>
          <RichText spans={block.richText} />
        </blockquote>
      )
    case 'code': {
      const code = blockPlainText(block)
      const language = (block.language || '').split(':')[0].trim().toLowerCase()
      if (language === 'mermaid') return <Mermaid chart={code} />
      return <HighlightedCode code={code} language={block.language} />
    }
    case 'to_do':
      return (
        <div className="not-typeset flex items-start gap-2">
          <Checkbox
            checked={Boolean(block.checked)}
            disabled
            aria-label={block.checked ? 'Completed task' : 'Incomplete task'}
            className="mt-1"
          />
          <div>
            <RichText spans={block.richText} />
          </div>
        </div>
      )
    case 'callout':
      return (
        <aside
          className="bg-muted/50 border-foreground flex items-start gap-3 border-l-2 px-4 py-3"
          role="note"
        >
          <span aria-hidden="true">{block.icon?.value || '💡'}</span>
          <div>
            <RichText spans={block.richText} />
          </div>
        </aside>
      )
    case 'toggle':
      return (
        <details>
          <summary>
            <RichText spans={block.richText} />
          </summary>
          {block.children && block.children.length > 0 && (
            <div>
              {block.children.map((child) => (
                <BlockRenderer key={child.id} block={child} />
              ))}
            </div>
          )}
        </details>
      )
    case 'divider':
      return <hr />
    case 'image':
      return (
        <figure>
          {block.imageUrl ? (
            <Image
              src={block.imageUrl}
              alt={block.imageCaption?.map((item) => item.text).join('') || 'Image in note'}
              width={1200}
              height={800}
              sizes="(min-width: 768px) 720px, 100vw"
              className="h-auto w-full"
            />
          ) : null}
          {block.imageCaption && block.imageCaption.length > 0 ? (
            <figcaption>
              <RichText spans={block.imageCaption} />
            </figcaption>
          ) : null}
        </figure>
      )
    case 'bookmark':
      {
        const youtubeUrl = extractYoutubeUrlFromBlock(block)
        if (youtubeUrl) {
          return (
            <div className="not-typeset overflow-hidden">
              <Youtube idOrUrl={youtubeUrl} className="h-full w-full" />
            </div>
          )
        }
      }
      return block.url ? (
        <a
          href={block.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground break-all [overflow-wrap:anywhere] hover:underline"
        >
          {block.url}
        </a>
      ) : null
    case 'link_preview':
      {
        const youtubeUrl = extractYoutubeUrlFromBlock(block)
        if (youtubeUrl) {
          return (
            <div className="not-typeset overflow-hidden">
              <Youtube idOrUrl={youtubeUrl} className="h-full w-full" />
            </div>
          )
        }
      }
      return block.url ? (
        <a
          href={block.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground bg-muted block break-all p-3 text-sm [overflow-wrap:anywhere] hover:underline"
        >
          {block.url}
        </a>
      ) : null
    case 'embed':
      {
        const youtubeUrl = extractYoutubeUrlFromBlock(block)
        if (youtubeUrl) {
          return (
            <div className="not-typeset overflow-hidden">
              <Youtube idOrUrl={youtubeUrl} className="h-full w-full" />
            </div>
          )
        }
      }
      return block.url ? (
        <div className="not-typeset overflow-hidden">
          <iframe
            src={block.url}
            className="h-[420px] w-full"
            loading="lazy"
            title="Embedded content"
          />
        </div>
      ) : null
    case 'video': {
      const youtubeUrl = extractYoutubeUrlFromBlock(block)
      return block.url ? (
        <div className="not-typeset overflow-hidden">
          {youtubeUrl ? (
            <Youtube idOrUrl={youtubeUrl} className="h-full w-full" />
          ) : (
            <video controls src={block.url} className="w-full">
              <track kind="captions" />
            </video>
          )}
        </div>
      ) : null
    }
    case 'audio':
      return block.url ? (
        <audio controls src={block.url} className="w-full">
          <track kind="captions" />
        </audio>
      ) : null
    case 'file':
      return block.url ? (
        <a
          href={block.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground inline-flex max-w-full break-all text-sm [overflow-wrap:anywhere] hover:underline"
        >
          {block.fileName || 'Download file'}
        </a>
      ) : null
    case 'pdf':
      return block.url ? (
        <div className="not-typeset overflow-hidden">
          <iframe src={block.url} className="h-[620px] w-full" loading="lazy" title="PDF preview" />
        </div>
      ) : null
    case 'equation':
      return <MathMarkup expression={block.equation || blockPlainText(block)} display />
    case 'bulleted_list_item':
      return (
        <li>
          <RichText spans={block.richText} />
          {block.children && block.children.length > 0 && (
            <ul>
              {block.children.map((child) => (
                <BlockRenderer key={child.id} block={child} />
              ))}
            </ul>
          )}
        </li>
      )
    case 'numbered_list_item':
      return (
        <li>
          <RichText spans={block.richText} />
          {block.children && block.children.length > 0 && (
            <ol>
              {block.children.map((child) => (
                <BlockRenderer key={child.id} block={child} />
              ))}
            </ol>
          )}
        </li>
      )
    case 'paragraph':
      {
        const youtubeUrl = extractYoutubeUrlFromBlock(block)
        if (youtubeUrl) {
          return (
            <div className="not-typeset overflow-hidden">
              <Youtube idOrUrl={youtubeUrl} className="h-full w-full" />
            </div>
          )
        }
      }
      return (
        <p>
          <RichText spans={block.richText} />
        </p>
      )
    default:
      return null
  }
}

const blockText = (block: NoteBlock) =>
  block.richText
    .map((span) => span.text)
    .join('')
    .trim()

const isHeading = (block: NoteBlock) =>
  block.type === 'heading_1' || block.type === 'heading_2' || block.type === 'heading_3'

const isEmptyParagraph = (block: NoteBlock) =>
  block.type === 'paragraph' && blockText(block).length === 0

const pruneEmptySections = (blocks: NoteBlock[]): NoteBlock[] => {
  const pruned: NoteBlock[] = []

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]
    if (isHeading(block)) {
      let cursor = index + 1
      let hasBody = false
      while (cursor < blocks.length && !isHeading(blocks[cursor])) {
        if (!isEmptyParagraph(blocks[cursor]) && blocks[cursor].type !== 'divider') {
          hasBody = true
          break
        }
        cursor += 1
      }
      if (!hasBody) {
        index = cursor - 1
        continue
      }
    }
    if (isEmptyParagraph(block)) continue
    pruned.push(block.children ? { ...block, children: pruneEmptySections(block.children) } : block)
  }

  return pruned
}

const renderBlocks = (blocks: NoteBlock[]) => {
  const elements: ReactElement[] = []
  let index = 0
  const visibleBlocks = pruneEmptySections(blocks)
  while (index < visibleBlocks.length) {
    const block = visibleBlocks[index]
    if (block.type === 'bulleted_list_item') {
      const listItems: NoteBlock[] = []
      while (index < visibleBlocks.length && visibleBlocks[index].type === 'bulleted_list_item')
        listItems.push(visibleBlocks[index++])
      elements.push(
        <ul key={`bullet-${listItems[0].id}`}>
          {listItems.map((item) => (
            <BlockRenderer key={item.id} block={item} />
          ))}
        </ul>
      )
      continue
    }
    if (block.type === 'numbered_list_item') {
      const listItems: NoteBlock[] = []
      while (index < visibleBlocks.length && visibleBlocks[index].type === 'numbered_list_item')
        listItems.push(visibleBlocks[index++])
      elements.push(
        <ol key={`number-${listItems[0].id}`}>
          {listItems.map((item) => (
            <BlockRenderer key={item.id} block={item} />
          ))}
        </ol>
      )
      continue
    }
    elements.push(<BlockRenderer key={block.id} block={block} />)
    index += 1
  }
  return elements
}

type NoteContentProps = {
  note: NotionNotePayload
  kind: 'note' | 'dish'
}

export function NoteLoadError({ message, retryHref }: { message: string; retryHref: string }) {
  return (
    <Card role="alert">
      <CardHeader>
        <CardTitle>
          <h2>Unable to load page</h2>
        </CardTitle>
        <CardDescription>{message}</CardDescription>
        <Button variant="outline" size="sm" className="w-fit" render={<Link href={retryHref} />}>
          Try again
        </Button>
      </CardHeader>
    </Card>
  )
}

export default function NoteContent({ note, kind }: NoteContentProps) {
  return (
    <article>
      <Card className="py-0">
        <CardHeader className="border-border/70 gap-4 border-b p-5 sm:p-6">
          <CardTitle>
            <h1 className="font-heading text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {note.icon.type === 'emoji' && note.icon.value ? (
                <span aria-hidden="true" className="mr-2">
                  {note.icon.value}
                </span>
              ) : null}
              {note.title}
            </h1>
          </CardTitle>
          <CardDescription>
            <div className="flex flex-wrap items-center gap-2">
              {kind === 'dish' ? (
                <>
                  {note.dateMade ? (
                    <span>
                      Made <time dateTime={note.dateMade}>{formatDate(note.dateMade)}</time>
                    </span>
                  ) : null}
                  {note.topic.map((item) => (
                    <Badge key={item.name} variant="secondary">
                      {item.name}
                    </Badge>
                  ))}
                  {note.status ? (
                    <Badge role="img" aria-label={`Rating: ${note.status.name}`} variant="outline">
                      {note.status.name}
                    </Badge>
                  ) : null}
                </>
              ) : (
                <>
                  <span>
                    Updated{' '}
                    <time dateTime={note.lastEditedTime}>{formatDate(note.lastEditedTime)}</time>
                  </span>
                  {note.topic.map((item) => (
                    <Badge key={item.name} variant="secondary">
                      {item.name}
                    </Badge>
                  ))}
                  {note.status ? <Badge variant="outline">{note.status.name}</Badge> : null}
                  {note.priority ? <Badge variant="outline">{note.priority.name}</Badge> : null}
                </>
              )}
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <div className="typeset typeset-docs">{renderBlocks(note.blocks)}</div>
        </CardContent>
      </Card>
    </article>
  )
}
