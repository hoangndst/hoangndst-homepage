import type { ReactNode } from 'react'
import { refractor, type Syntax } from 'refractor/lib/core'
import arduino from 'refractor/lang/arduino'
import bash from 'refractor/lang/bash'
import basic from 'refractor/lang/basic'
import c from 'refractor/lang/c'
import clike from 'refractor/lang/clike'
import cpp from 'refractor/lang/cpp'
import csharp from 'refractor/lang/csharp'
import css from 'refractor/lang/css'
import diff from 'refractor/lang/diff'
import docker from 'refractor/lang/docker'
import go from 'refractor/lang/go'
import ini from 'refractor/lang/ini'
import java from 'refractor/lang/java'
import javascript from 'refractor/lang/javascript'
import json from 'refractor/lang/json'
import kotlin from 'refractor/lang/kotlin'
import less from 'refractor/lang/less'
import lua from 'refractor/lang/lua'
import makefile from 'refractor/lang/makefile'
import markdown from 'refractor/lang/markdown'
import markup from 'refractor/lang/markup'
import markupTemplating from 'refractor/lang/markup-templating'
import objectivec from 'refractor/lang/objectivec'
import perl from 'refractor/lang/perl'
import php from 'refractor/lang/php'
import python from 'refractor/lang/python'
import r from 'refractor/lang/r'
import regex from 'refractor/lang/regex'
import ruby from 'refractor/lang/ruby'
import rust from 'refractor/lang/rust'
import sass from 'refractor/lang/sass'
import scss from 'refractor/lang/scss'
import sql from 'refractor/lang/sql'
import swift from 'refractor/lang/swift'
import typescript from 'refractor/lang/typescript'
import vbnet from 'refractor/lang/vbnet'
import yaml from 'refractor/lang/yaml'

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

// Import each grammar so the production bundle keeps it. Refractor's default
// entry registers languages as a side effect, and the Next server build drops those.
const SYNTAXES: Syntax[] = [
  clike,
  c,
  cpp,
  arduino,
  bash,
  csharp,
  markup,
  css,
  diff,
  go,
  ini,
  java,
  regex,
  javascript,
  json,
  kotlin,
  less,
  lua,
  makefile,
  yaml,
  markdown,
  objectivec,
  perl,
  markupTemplating,
  php,
  python,
  r,
  ruby,
  rust,
  sass,
  scss,
  sql,
  swift,
  typescript,
  basic,
  vbnet,
  docker,
]

for (const syntax of SYNTAXES) {
  if (!refractor.registered(syntax.displayName)) refractor.register(syntax)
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
  let highlighted: ReactNode = code
  let className: string | undefined

  if (lang && lang !== 'plaintext' && refractor.registered(lang)) {
    try {
      highlighted = renderNodes(refractor.highlight(code, lang).children as HighlightNode[])
      className = `language-${lang}`
    } catch {
      highlighted = code
    }
  }

  return (
    <pre>
      <code className={className}>{highlighted}</code>
    </pre>
  )
}
