import SectionContainer from '@/components/SectionContainer'
import { Skeleton } from '@/components/ui/skeleton'

export default function NoteDetailLoading() {
  return (
    <SectionContainer>
      <div className="mx-auto w-full sm:max-w-[768px]">
        <div role="status" aria-label="Loading note" className="flex flex-col gap-4 py-16">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
        </div>
      </div>
    </SectionContainer>
  )
}
