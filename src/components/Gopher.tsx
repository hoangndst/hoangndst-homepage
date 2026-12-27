'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const GopherScene = dynamic(() => import('./GopherScene'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
})

export default function Gopher({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [orbiting, setOrbiting] = useState(false)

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
        'relative mx-auto aspect-[4/3] w-full max-w-[32rem] overflow-hidden lg:max-w-none',
        className
      )}
      aria-label="Clay Go gopher mainframe diorama. Drag to orbit."
    >
      {isVisible ? <GopherScene orbiting={orbiting} /> : <Skeleton className="h-full w-full" />}
      <div className="absolute right-2 bottom-2 z-10 sm:right-3 sm:bottom-3">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="relative after:absolute after:-inset-2 after:content-['']"
          aria-label={orbiting ? 'Pause orbit' : 'Play orbit'}
          aria-pressed={orbiting}
          onClick={() => setOrbiting((value) => !value)}
        >
          {orbiting ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
        </Button>
      </div>
    </div>
  )
}
