import type { TreeNode, FolderNode } from '../types/tree'

export function findNodeByPath(root: TreeNode, segments: string[]): TreeNode | null {
  if (segments.length === 0) return root

  if (root.type !== 'folder') return null

  const [head, ...rest] = segments
  const child = root.children.find((c) => c.name === head) ?? null
  if (child === null) return null

  return rest.length === 0 ? child : findNodeByPath(child, rest)
}

export function calcTotalSize(node: FolderNode): number {
  return node.children.reduce((sum, child) => {
    if (child.type === 'file') return sum + child.size
    return sum + calcTotalSize(child)
  }, 0)
}

export interface SearchResult {
  node: TreeNode
  path: string
}

export function searchNodes(root: TreeNode, query: string): SearchResult[] {
  const q = query.toLowerCase().trim()
  if (q === '') return []

  const results: SearchResult[] = []

  function walk(node: TreeNode, currentPath: string) {
    const path = currentPath === '' ? node.name : `${currentPath}/${node.name}`
    if (node.name.toLowerCase().includes(q)) {
      results.push({ node, path })
    }
    if (node.type === 'folder') {
      for (const child of node.children) {
        walk(child, path)
      }
    }
  }

  // Start walking children of root so the root itself is not in results
  if (root.type === 'folder') {
    for (const child of root.children) {
      walk(child, root.name)
    }
  }

  return results
}
