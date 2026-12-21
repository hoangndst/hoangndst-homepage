'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

const GopherScene = dynamic(() => import('./GopherScene'), {
  ssr: false,
  loading: () => <Skeleton className="h-48 w-full" />,
})

export default function Gopher() {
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
      className="flex h-48 w-full items-center justify-center"
      role="img"
      aria-label="Animated three-dimensional Go gopher illustration"
    >
      {isVisible ? <GopherScene /> : <Skeleton className="h-48 w-full" />}
    </div>
  )
}
