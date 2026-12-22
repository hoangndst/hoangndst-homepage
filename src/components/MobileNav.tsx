'use client'

import { useState } from 'react'
import { ListIcon, XIcon } from '@phosphor-icons/react'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import Link from './Link'
import headerNavLinks from '@/data/headerNavLinks'

const MobileNav = () => {
  const pathname = usePathname()
  const [navOpen, setNavOpen] = useState(false)
  const isActivePath = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))

  return (
    <Sheet open={navOpen} onOpenChange={setNavOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="min-h-11 min-w-11 sm:hidden"
            aria-label={navOpen ? 'Close navigation menu' : 'Open navigation menu'}
          />
        }
      >
        {navOpen ? <XIcon aria-hidden="true" /> : <ListIcon aria-hidden="true" />}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-sm">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Browse all pages from the mobile menu.</SheetDescription>
        </SheetHeader>
        <nav className="mt-20 flex flex-col gap-2 px-4 pb-6">
          {headerNavLinks.map((link) => (
            <Button
              key={link.title}
              variant={isActivePath(link.href) ? 'secondary' : 'ghost'}
              className="h-auto min-h-11 justify-start px-3 py-2 text-sm"
              render={
                <Link
                  href={link.href}
                  aria-current={isActivePath(link.href) ? 'page' : undefined}
                  onClick={() => setNavOpen(false)}
                />
              }
            >
              {link.title}
            </Button>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export default MobileNav
