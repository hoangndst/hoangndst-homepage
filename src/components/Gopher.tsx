'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const GopherScene = dynamic(() => import('./GopherScene'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
})

export default function Gopher({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !('IntersectionObserver' in window)) {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '120px' }
    )

    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative h-[22rem] w-full touch-none overflow-hidden sm:h-[28rem] md:h-[32rem]',
        className
      )}
      aria-label="Clay Go gopher mainframe diorama. Drag to orbit."
    >
      {isVisible ? <GopherScene /> : <Skeleton className="h-full w-full" />}
    </div>
  )
}
