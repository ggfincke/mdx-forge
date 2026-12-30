// src/compiler/pipeline/remark/restore-directives.ts
// restore unhandled text & leaf directives to their authored source

import { SKIP, visit } from 'unist-util-visit'
import type { Root, Parent, PhrasingContent, RootContent } from 'mdast'
import type { LeafDirective, TextDirective } from 'mdast-util-directive'
import type { VFile } from 'vfile'

// rebuild `:name[label]{attrs}` as text around its already parsed label
function restoreSource(
  node: TextDirective | LeafDirective,
  source: string
): PhrasingContent[]
{
  const start = node.position?.start.offset
  const end = node.position?.end.offset
  if (start === undefined || end === undefined)
  {
    const marker = node.type === 'textDirective' ? ':' : '::'
    return [{ type: 'text', value: marker + node.name }, ...node.children]
  }

  const labelStart = node.children[0]?.position?.start.offset
  const labelEnd = node.children.at(-1)?.position?.end.offset
  if (labelStart === undefined || labelEnd === undefined)
  {
    return [{ type: 'text', value: source.slice(start, end) }]
  }
  return [
    { type: 'text', value: source.slice(start, labelStart) },
    ...node.children,
    { type: 'text', value: source.slice(labelEnd, end) },
  ]
}

// ordinary prose such as `10:30` or `foo:bar` parses as a text directive;
// run after custom plugins so directives claimed via data.hName are untouched
export default function remarkRestoreDirectives()
{
  return (tree: Root, file: VFile) =>
  {
    const source = String(file)
    visit(tree, (node, index, parent) =>
    {
      if (
        (node.type !== 'textDirective' && node.type !== 'leafDirective') ||
        index === undefined ||
        !parent ||
        node.data?.hName
      )
      {
        return
      }
      const directive = node as TextDirective | LeafDirective
      const restored = restoreSource(directive, source)
      const replacement: RootContent[] =
        directive.type === 'textDirective'
          ? restored
          : [
              {
                type: 'paragraph',
                children: restored,
                position: directive.position,
              },
            ]
      ;(parent as Parent).children.splice(index, 1, ...replacement)
      // revisit from the same index so nested label directives are restored
      return [SKIP, index]
    })
  }
}
