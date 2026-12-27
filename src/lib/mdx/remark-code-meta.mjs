import { visit } from 'unist-util-visit'

const captionFrom = (meta, filename) => {
  const match = /caption="([^"]+)"/.exec(meta || '')
  return match?.[1] || filename || ''
}

/**
 * Blog fences often use `language:filename`. Keep the language for the
 * highlighter and pass the caption and line-number flag to the code block.
 */
export default function remarkCodeMeta() {
  return (tree) => {
    visit(tree, 'code', (node) => {
      let filename = ''
      if (node.lang?.includes(':')) {
        const [language, file] = node.lang.split(':')
        node.lang = language || null
        filename = file || ''
      }

      const meta = node.meta || ''
      node.data ??= {}
      node.data.hProperties = {
        ...(node.data.hProperties || {}),
        'data-language': node.lang || '',
        'data-caption': captionFrom(meta, filename),
        'data-line-numbers': /\bshowLineNumbers\b/.test(meta) ? 'true' : 'false',
      }
    })
  }
}
