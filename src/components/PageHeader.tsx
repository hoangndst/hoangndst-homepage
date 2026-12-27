import type { ReactNode } from 'react'

export function PageBreadcrumbs({ children }: { children: ReactNode }) {
  return <div className="pb-8 pt-6">{children}</div>
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <header className="border-border/70 border-b pb-8">
      <p className="text-muted-foreground mb-3 font-mono text-xs uppercase tracking-[0.18em]">
        {eyebrow}
      </p>
      <h1 className="font-heading text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      {description ? (
        <p className="text-muted-foreground mt-4 max-w-2xl text-pretty text-base leading-7">
          {description}
        </p>
      ) : null}
      {children}
    </header>
  )
}
