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
  const [autoOrbit, setAutoOrbit] = useState(false)

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const updateOrbitPreference = () => setAutoOrbit(motionPreference.matches)

    updateOrbitPreference()
    motionPreference.addEventListener('change', updateOrbitPreference)
    return () => motionPreference.removeEventListener('change', updateOrbitPreference)
  }, [])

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
        'relative w-full overflow-hidden',
        'h-[min(22rem,calc(100svh-20rem))] sm:h-[min(24rem,calc(100svh-22rem))] md:h-[22rem]',
        className
      )}
      aria-label="Clay Go gopher mainframe diorama. Drag to orbit. Scroll or pinch to zoom in."
    >
      {isVisible ? <GopherScene autoOrbit={autoOrbit} /> : <Skeleton className="h-full w-full" />}
      <div className="absolute right-3 bottom-3 z-10">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-pressed={autoOrbit}
          onClick={() => setAutoOrbit((orbiting) => !orbiting)}
        >
          {autoOrbit ? (
            <PauseIcon data-icon="inline-start" weight="fill" />
          ) : (
            <PlayIcon data-icon="inline-start" weight="fill" />
          )}
          {autoOrbit ? 'Stop orbit' : 'Start orbit'}
        </Button>
      </div>
    </div>
  )
}
