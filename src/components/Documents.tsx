'use client'

import { Doc } from '@/data/documentsData'
import { useEffect, useState } from 'react'
import { EnvelopeSimpleIcon, FileTextIcon, ArrowsClockwiseIcon } from '@phosphor-icons/react'
import Link from './Link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Skeleton } from '@/components/ui/skeleton'

const MIN_CONTAINER_HEIGHT = 400
const ROWS_PER_PAGE_OPTIONS = [10, 20, 50]

/**
 * Formats a date string into a human-readable string.
 * @param {string | undefined} dateString - The date string to format.
 * @returns {string} The formatted date, or '-' if undefined, or the original string if invalid.
 * If dateString is undefined, returns '-'. If dateString is invalid, returns the original string.
 */
function formatDate(dateString?: string) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

// Helper to get a generic document icon
function getFileIcon() {
  return <FileTextIcon className="text-muted-foreground size-4" aria-hidden="true" />
}

// Skeleton loader for table
function SkeletonTable({ rows = 10 }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead colSpan={4} className="h-12">
            <Skeleton className="mx-auto h-4 w-1/3" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: rows }).map((_, i) => (
          <TableRow key={`documents-skeleton-row-${i}`}>
            <TableCell>
              <Skeleton className="h-4 w-32" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-16" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const Documents = () => {
  const [documents, setDocuments] = useState<Doc[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [rowsPerPage, setRowsPerPage] = useState(ROWS_PER_PAGE_OPTIONS[0])
  const [error, setError] = useState<string | null>(null)

  // Fetch documents function (used on mount and refresh)
  const fetchDocuments = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/documents`)
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Unable to load documents.')
      }
      setDocuments(Array.isArray(data.objects) ? data.objects : [])
    } catch (err) {
      console.error('Failed to fetch documents:', err)
      setError('Documents could not be loaded. Try again in a moment.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  // Reset to first page if rowsPerPage changes
  useEffect(() => {
    setCurrentPage(1)
  }, [rowsPerPage])

  const totalPages = Math.max(1, Math.ceil(documents.length / rowsPerPage))
  const paginatedDocuments = documents.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  )
  const totalDocs = documents.length
  const startIdx = totalDocs === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1
  const endIdx = Math.min(currentPage * rowsPerPage, totalDocs)

  return (
    <div className="bg-card w-full p-2 sm:p-4" style={{ minHeight: MIN_CONTAINER_HEIGHT }}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <EnvelopeSimpleIcon className="text-muted-foreground" aria-hidden="true" />
          hoangndst
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1"
          onClick={() => fetchDocuments()}
          disabled={isLoading}
          title="Refresh"
          aria-label="Refresh documents"
        >
          <ArrowsClockwiseIcon
            data-icon="inline-start"
            className={isLoading ? 'animate-spin' : undefined}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>
      <div className="w-full">
        {isLoading ? (
          <SkeletonTable rows={rowsPerPage} />
        ) : error ? (
          <Card role="alert">
            <CardContent className="flex flex-col items-start gap-3 py-6">
              <div>
                <p className="font-medium">Documents couldn’t be loaded</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  The document list is unavailable right now.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={fetchDocuments}>
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : totalDocs === 0 ? (
          <Card>
            <CardContent className="py-6">
              <p className="font-medium">No documents available</p>
              <p className="text-muted-foreground mt-1 text-sm">Check back later for updates.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/60">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Last Modified</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDocuments.map((document) => (
                  <TableRow key={document.name}>
                    <TableCell className="max-w-[340px]">
                      <div className="flex items-center gap-2">
                        {getFileIcon()}
                        <span className="truncate font-medium">
                          {document.downloadUrl ? (
                            <Link
                              href={document.downloadUrl}
                              aria-label={`Open ${document.name}`}
                              className="focus-visible:ring-ring underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2"
                            >
                              {document.name}
                            </Link>
                          ) : (
                            document.name
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(document.lastModified)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{document.size || '-'}</TableCell>
                    <TableCell className="text-right">
                      {document.downloadUrl ? (
                        <Button
                          variant="outline"
                          size="sm"
                          render={
                            <Link
                              href={document.downloadUrl}
                              aria-label={`Download ${document.name}`}
                            />
                          }
                        >
                          Download
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-xs">No action</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
      {/* Pagination Controls */}
      {!isLoading && !error && totalDocs > 0 && totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 text-sm">
          <span className="text-muted-foreground">Rows per page</span>
          <Select
            value={String(rowsPerPage)}
            onValueChange={(value) => {
              if (value !== null) setRowsPerPage(Number(value))
            }}
          >
            <SelectTrigger className="w-20" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {ROWS_PER_PAGE_OPTIONS.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <span className="text-muted-foreground ml-1" role="status" aria-live="polite">
            {startIdx}-{endIdx} of {totalDocs}
          </span>
          <Pagination className="mx-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  render={<button type="button" />}
                  aria-disabled={currentPage === 1}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : undefined}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  render={<button type="button" />}
                  aria-disabled={currentPage === totalPages}
                  className={
                    currentPage === totalPages ? 'pointer-events-none opacity-50' : undefined
                  }
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  )
}

export default Documents
