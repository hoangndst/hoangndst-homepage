import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react'
import { Mermaid } from '@/components/Mermaid'
import { HighlightedCode } from '@/components/content/HighlightedCode'

const textFrom = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textFrom).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return textFrom(node.props.children)
  return ''
}

const prop = (props: Record<string, unknown>, ...keys: string[]) => {
  for (const key of keys) {
    const value = props[key]
    if (typeof value === 'string' && value) return value
    if (value === true) return 'true'
  }
  return ''
}

export async function MdxPre({ children }: ComponentProps<'pre'>) {
  const child = Children.toArray(children).find((node) => isValidElement(node))
  if (!child || !isValidElement<Record<string, unknown>>(child)) {
    return <pre>{children}</pre>
  }

  const props = child.props
  const className = typeof props.className === 'string' ? props.className : ''
  const language =
    prop(props, 'data-language', 'dataLanguage') || className.replace(/^language-/, '')
  const title = prop(props, 'data-caption', 'dataCaption')
  const lineNumbers = prop(props, 'data-line-numbers', 'dataLineNumbers') === 'true'
  const code = textFrom(props.children as ReactNode)

  if (language === 'mermaid') return <Mermaid chart={code} />

  return (
    <HighlightedCode
      code={code}
      language={language}
      title={title || undefined}
      lineNumbers={lineNumbers}
    />
  )
}
