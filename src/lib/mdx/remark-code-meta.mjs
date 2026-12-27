import { visit } from 'unist-util-visit'

/**
 * Blog fences often use `language:filename`. Prism treats the whole string as
 * the language, so highlighting never runs. Keep the language and preserve the
 * filename in the fence meta.
 */
export default function remarkCodeMeta() {
  return (tree) => {
    visit(tree, 'code', (node) => {
      if (!node.lang || !node.lang.includes(':')) return

      const [language, filename] = node.lang.split(':')
      node.lang = language || null

      if (!filename) return
      const meta = node.meta || ''
      if (meta.includes(filename)) return
      node.meta = [meta, `filename="${filename}"`].filter(Boolean).join(' ')
    })
  }
}
