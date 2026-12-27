import type { NotionTableCell, NotionTableColumn, NotionTableRow } from '@/lib/notionTable'

const dateFromRow = (row: NotionTableRow, columns: NotionTableColumn[]) => {
  const dateColumn = columns.find((column) => column.type === 'date')
  if (!dateColumn) return ''
  const cell: NotionTableCell | undefined = row.cells[dateColumn.id]
  return cell?.kind === 'date' && cell.iso ? cell.iso : ''
}

export const sortNotionRowsByDate = (columns: NotionTableColumn[], rows: NotionTableRow[]) =>
  [...rows].sort((left, right) => {
    const leftDate = dateFromRow(left, columns)
    const rightDate = dateFromRow(right, columns)
    if (leftDate === rightDate) return 0
    if (!leftDate) return 1
    if (!rightDate) return -1
    return rightDate.localeCompare(leftDate)
  })
