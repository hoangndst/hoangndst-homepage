'use client'

import siteMetadata from '@/data/siteMetadata'
import { useEffect, useState, useRef, useCallback } from 'react'
import { ArrowUpIcon, ChatCircleIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

const ScrollTopAndComment = () => {
  const [show, setShow] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleScrollToComment = useCallback(() => {
    const el = document.getElementById('comment')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShow(!entry.isIntersecting)
      },
      { threshold: 0 }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div
        ref={sentinelRef}
        className="pointer-events-none absolute top-0 h-px w-px"
        aria-hidden="true"
      />
      <div
        className={`fixed bottom-8 end-6 z-40 flex flex-col gap-2.5 transition-all duration-300 ease-out ${
          show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        {siteMetadata.comments?.provider && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Scroll to comments"
            onClick={handleScrollToComment}
          >
            <ChatCircleIcon
              className="text-muted-foreground"
              size={18}
              weight="bold"
              aria-hidden="true"
            />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Scroll to top"
          onClick={handleScrollTop}
        >
          <ArrowUpIcon
            className="text-muted-foreground"
            size={18}
            weight="bold"
            aria-hidden="true"
          />
        </Button>
      </div>
    </>
  )
}

export default ScrollTopAndComment
