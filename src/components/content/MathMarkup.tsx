import { renderMath } from '@/lib/math'

export function MathMarkup({
  expression,
  display = false,
}: {
  expression: string
  display?: boolean
}) {
  return (
    <span
      className={display ? 'katex-display-wrap' : undefined}
      dangerouslySetInnerHTML={{ __html: renderMath(expression, display) }}
    />
  )
}
