import { visit } from 'unist-util-visit'

/**
 * Turn ```mermaid fences into the existing Mermaid MDX component.
 */
export default function remarkMermaid() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return
      if ((node.lang || '').toLowerCase() !== 'mermaid') return

      parent.children[index] = {
        type: 'mdxJsxFlowElement',
        name: 'Mermaid',
        attributes: [
          {
            type: 'mdxJsxAttribute',
            name: 'chart',
            value: node.value,
          },
        ],
        children: [],
      }
    })
  }
}
