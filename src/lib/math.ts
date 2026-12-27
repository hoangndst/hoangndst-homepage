import katex from 'katex'

export const renderMath = (expression: string, displayMode = false) =>
  katex.renderToString(expression, {
    displayMode,
    throwOnError: false,
    strict: 'ignore',
    output: 'html',
  })

type MathPart = { type: 'text'; value: string } | { type: 'math'; value: string; display: boolean }

const MATH_PATTERN = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g

const looksLikeCurrency = (value: string) => /^\d[\d.,]*$/.test(value.trim())

export const splitMath = (text: string): MathPart[] => {
  const parts: MathPart[] = []
  let lastIndex = 0

  for (const match of text.matchAll(MATH_PATTERN)) {
    const index = match.index ?? 0
    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) })
    }

    const display = Boolean(match[1] || match[2])
    const value = (match[1] || match[2] || match[3] || match[4] || '').trim()
    if (!display && looksLikeCurrency(value)) {
      parts.push({ type: 'text', value: match[0] })
    } else if (value) {
      parts.push({ type: 'math', value, display })
    } else {
      parts.push({ type: 'text', value: match[0] })
    }

    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) })
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: text }]
}
