import SectionContainer from '@/components/SectionContainer'
import { Skeleton } from '@/components/ui/skeleton'

export default function CookingLoading() {
  return (
    <SectionContainer>
      <div className="mx-auto w-full sm:max-w-[768px]">
        <div role="status" aria-label="Loading dishes" className="flex flex-col gap-5 py-16">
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
      </div>
    </SectionContainer>
  )
}
