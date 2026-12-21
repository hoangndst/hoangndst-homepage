'use client'

import { useEffect, useState } from 'react'
import Link from '@/components/Link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { NotionTableCell, NotionTableColumn, NotionTableRow } from '@/lib/notionTable'

type ApiResponse = {
  columns?: NotionTableColumn[]
  rows?: NotionTableRow[]
  error?: string
}

export type NotionArchiveProps = {
  apiPath: string
  rowLinkPrefix: string
  variant: 'notes' | 'cooking'
}

const titleForRow = (row: NotionTableRow, columns: NotionTableColumn[]) => {
  const title = columns.find((column) => column.type === 'title')
  const cell = title ? row.cells[title.id] : undefined
  if (cell?.kind === 'title') return cell.text
  return 'Untitled'
}

const columnNamed = (columns: NotionTableColumn[], pattern: RegExp) =>
  columns.find((column) => pattern.test(column.name))

const dateFrom = (cell?: NotionTableCell) => (cell?.kind === 'date' ? cell.iso : null)

const formatDate = (iso: string | null) => {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

const optionsFrom = (cell?: NotionTableCell) =>
  cell?.kind === 'options' ? cell.options.map((option) => option.name) : []

const textFrom = (cell?: NotionTableCell) => {
  if (cell?.kind === 'plain' || cell?.kind === 'title') return cell.text
  return ''
}

const Rating = ({ cell }: { cell?: NotionTableCell }) => {
  const rating = optionsFrom(cell)[0]
  if (!rating) return null
  const match = rating.match(/^(⭐+)(?:\s+(.*))?$/u)
  return (
    <Badge role="img" aria-label={rating} variant="outline">
      {match ? (
        <>
          <span aria-hidden="true">{match[1]}</span>
          {match[2] ? <span className="text-muted-foreground ml-2">{match[2]}</span> : null}
        </>
      ) : (
        rating
      )}
    </Badge>
  )
}

export default function NotionArchive({ apiPath, rowLinkPrefix, variant }: NotionArchiveProps) {
  const [columns, setColumns] = useState<NotionTableColumn[]>([])
  const [rows, setRows] = useState<NotionTableRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await fetch(apiPath, { signal: controller.signal })
        const data = (await response.json()) as ApiResponse
        if (!response.ok) {
          setError(data.error || 'Unable to load entries.')
          return
        }
        setColumns(data.columns || [])
        setRows(data.rows || [])
      } catch (err) {
        if (controller.signal.aborted) return
        setError('Network error while loading entries.')
        console.error('Notion archive fetch failed:', err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [apiPath, retryCount])

  const retry = () => {
    setIsLoading(true)
    setError(null)
    setRetryCount((count) => count + 1)
  }

  if (isLoading)
    return (
      <div role="status" aria-label="Loading entries" className="flex flex-col gap-5 py-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="border-border/70 flex flex-col gap-3 border-b pb-5"
          >
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>
    )

  if (error)
    return (
      <Card role="alert">
        <CardHeader>
          <CardTitle>
            <h2>Unable to load entries</h2>
          </CardTitle>
          <CardDescription>{error}</CardDescription>
          <Button type="button" variant="outline" size="sm" onClick={retry} className="w-fit">
            Try again
          </Button>
        </CardHeader>
      </Card>
    )

  if (columns.length === 0 || rows.length === 0)
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>No entries yet</h2>
          </CardTitle>
          <CardDescription>This archive is empty for now.</CardDescription>
        </CardHeader>
      </Card>
    )

  const dateColumn = columns.find((column) => column.type === 'date')
  const topicColumn = columnNamed(columns, variant === 'notes' ? /topic/i : /meal type/i)
  const statusColumn = columnNamed(columns, variant === 'notes' ? /status/i : /rating/i)
  const notesColumn = columnNamed(columns, /notes/i)

  return (
    <section
      aria-label={variant === 'notes' ? 'Notes archive' : 'Cooking archive'}
      className="pt-4"
    >
      <ol className="border-border/70 divide-border/70 divide-y border-y">
        {rows.map((row, index) => {
          const title = titleForRow(row, columns)
          const date = dateFrom(dateColumn ? row.cells[dateColumn.id] : undefined)
          const topics = optionsFrom(topicColumn ? row.cells[topicColumn.id] : undefined)
          const statusCell = statusColumn ? row.cells[statusColumn.id] : undefined
          const note = textFrom(notesColumn ? row.cells[notesColumn.id] : undefined)

          return (
            <li key={row.pageId}>
              <div className="grid gap-4 py-6 md:grid-cols-[2rem_minmax(0,1fr)] md:items-center">
                <span className="text-muted-foreground hidden font-mono text-xs md:block">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                    {date ? <time dateTime={date}>{formatDate(date)}</time> : null}
                    {statusCell?.kind === 'options' && statusCell.options[0] ? (
                      variant === 'cooking' ? (
                        <Rating cell={statusCell} />
                      ) : (
                        <Badge variant="outline">{statusCell.options[0].name}</Badge>
                      )
                    ) : null}
                  </div>
                  <h2 className="font-heading mt-2 text-balance text-lg font-semibold tracking-tight sm:text-xl">
                    <Link
                      href={`${rowLinkPrefix}/${row.pageId}`}
                      className="text-foreground focus-visible:ring-ring hover:text-primary focus-visible:ring-2"
                    >
                      {row.icon.type === 'emoji' && row.icon.value ? (
                        <span aria-hidden="true" className="mr-2 font-sans">
                          {row.icon.value}
                        </span>
                      ) : null}
                      {title}
                    </Link>
                  </h2>
                  {note ? (
                    <p className="text-muted-foreground mt-1.5 max-w-2xl text-pretty text-sm leading-6">
                      {note}
                    </p>
                  ) : null}
                  {topics.length > 0 ? (
                    <p className="mt-3 flex flex-wrap gap-1.5">
                      {topics.map((topic) => (
                        <Badge key={topic} variant="secondary" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
