import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { highlightCode } from '@/lib/highlighter'

const LANGUAGE_ALIASES: Record<string, string> = {
  py: 'python',
  js: 'javascript',
  ts: 'typescript',
  sh: 'bash',
  shell: 'bash',
  yml: 'yaml',
  'c++': 'cpp',
  dockerfile: 'dockerfile',
  docker: 'dockerfile',
}

const normalizeLanguage = (language?: string) => {
  const raw = (language || '').split(':')[0].trim().toLowerCase()
  if (!raw || raw === 'plain text' || raw === 'plaintext' || raw === 'text') return ''
  return LANGUAGE_ALIASES[raw] || raw
}

export async function HighlightedCode({
  code,
  language,
  title,
  lineNumbers = false,
}: {
  code: string
  language?: string
  title?: string
  lineNumbers?: boolean
}) {
  const source = code.replace(/\n$/, '')
  const lang = normalizeLanguage(language)
  const highlighted = lang ? await highlightCode(source, lang) : null

  return (
    <CodeBlock className="not-typeset my-6">
      {title ? (
        <CodeBlockHeader>
          <CodeBlockTitle>{title}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>
          <CodeBlockCopyButton value={source} />
        </CodeBlockActions>
      )}
      <CodeBlockContent lineNumbers={lineNumbers}>
        {highlighted
          ? highlighted.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
          : source}
      </CodeBlockContent>
    </CodeBlock>
  )
}
