import type { ReactNode } from 'react'
import { refractor } from 'refractor'

const LANGUAGE_ALIASES: Record<string, string> = {
  py: 'python',
  js: 'javascript',
  ts: 'typescript',
  sh: 'bash',
  shell: 'bash',
  yml: 'yaml',
  'c++': 'cpp',
  'plain text': 'plaintext',
  plaintext: 'plaintext',
  text: 'plaintext',
  dockerfile: 'docker',
}

type HighlightNode = {
  type: string
  value?: string
  properties?: { className?: unknown }
  children?: HighlightNode[]
}

const normalizeLanguage = (language?: string) => {
  const raw = (language || '').split(':')[0].trim().toLowerCase()
  return LANGUAGE_ALIASES[raw] || raw
}

const classNameFrom = (value: unknown) => {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join(' ')
  return typeof value === 'string' ? value : undefined
}

const renderNodes = (nodes: HighlightNode[], keyPrefix = ''): ReactNode =>
  nodes.map((node, index) => {
    const key = `${keyPrefix}${index}`
    if (node.type === 'text') return node.value
    if (node.type !== 'element') return null

    return (
      <span key={key} className={classNameFrom(node.properties?.className)}>
        {renderNodes(node.children || [], `${key}-`)}
      </span>
    )
  })

export function HighlightedCode({ code, language }: { code: string; language?: string }) {
  const lang = normalizeLanguage(language)
  const canHighlight = Boolean(lang && lang !== 'plaintext' && refractor.registered(lang))

  return (
    <pre>
      <code className={canHighlight ? `language-${lang}` : undefined}>
        {canHighlight ? renderNodes(refractor.highlight(code, lang).children) : code}
      </code>
    </pre>
  )
}
