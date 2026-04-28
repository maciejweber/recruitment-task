import { describe, it, expect } from 'vitest'
import { calcTotalSize, findNodeByPath, searchNodes } from '../tree'
import type { FolderNode, TreeNode } from '../../types/tree'

// shared fixtures 

const singleFile: TreeNode = { type: 'file', name: 'index.ts', size: 1024 }

const flat: FolderNode = {
  type: 'folder',
  name: 'src',
  children: [
    { type: 'file', name: 'index.ts', size: 1000 },
    { type: 'file', name: 'App.tsx', size: 500 },
  ],
}

const nested: FolderNode = {
  type: 'folder',
  name: 'root',
  children: [
    {
      type: 'folder',
      name: 'src',
      children: [
        { type: 'file', name: 'index.ts', size: 1000 },
        {
          type: 'folder',
          name: 'components',
          children: [
            { type: 'file', name: 'Button.tsx', size: 200 },
            { type: 'file', name: 'Input.tsx', size: 300 },
          ],
        },
      ],
    },
    { type: 'file', name: 'README.md', size: 400 },
  ],
}

const emptyFolder: FolderNode = { type: 'folder', name: 'empty', children: [] }

// calcTotalSize

describe('calcTotalSize', () => {
  it('returns 0 for empty folder', () => {
    expect(calcTotalSize(emptyFolder)).toBe(0)
  })

  it('sums direct file children', () => {
    expect(calcTotalSize(flat)).toBe(1500)
  })

  it('sums files recursively across nested folders', () => {
    expect(calcTotalSize(nested)).toBe(1900)
  })
})

// findNodeByPath

describe('findNodeByPath', () => {
  it('returns root when segments are empty', () => {
    expect(findNodeByPath(nested, [])).toBe(nested)
  })

  it('finds a direct file child', () => {
    expect(findNodeByPath(nested, ['README.md'])).toBe(nested.children[1])
  })

  it('finds a deeply nested file', () => {
    const result = findNodeByPath(nested, ['src', 'components', 'Button.tsx'])
    expect(result).not.toBeNull()
    expect(result?.name).toBe('Button.tsx')
  })

  it('finds an intermediate folder', () => {
    const result = findNodeByPath(nested, ['src', 'components'])
    expect(result?.type).toBe('folder')
    expect(result?.name).toBe('components')
  })

  it('returns null for a missing segment', () => {
    expect(findNodeByPath(nested, ['src', 'missing.ts'])).toBeNull()
  })

  it('returns null when traversing into a file', () => {
    expect(findNodeByPath(singleFile, ['anything'])).toBeNull()
  })
})

// searchNodes

describe('searchNodes', () => {
  it('returns empty array for empty query', () => {
    expect(searchNodes(nested, '')).toHaveLength(0)
  })

  it('returns empty array for whitespace-only query', () => {
    expect(searchNodes(nested, '   ')).toHaveLength(0)
  })

  it('finds files by exact name', () => {
    const results = searchNodes(nested, 'README.md')
    expect(results).toHaveLength(1)
    expect(results[0].node.name).toBe('README.md')
  })

  it('is case-insensitive', () => {
    const lower = searchNodes(nested, 'button.tsx')
    const upper = searchNodes(nested, 'BUTTON.TSX')
    expect(lower).toHaveLength(1)
    expect(upper).toHaveLength(1)
  })

  it('finds multiple matches for a partial query', () => {
    // 'index.ts' and 'Button.tsx' and 'Input.tsx' all contain 'ts'
    const results = searchNodes(nested, 'tsx')
    const names = results.map((r) => r.node.name)
    expect(names).toContain('Button.tsx')
    expect(names).toContain('Input.tsx')
  })

  it('does not include the root node itself', () => {
    const results = searchNodes(nested, 'root')
    expect(results.map((r) => r.node.name)).not.toContain('root')
  })

  it('includes correct path for nested results', () => {
    const results = searchNodes(nested, 'Button.tsx')
    expect(results[0].path).toBe('root/src/components/Button.tsx')
  })

  it('returns empty array when nothing matches', () => {
    expect(searchNodes(nested, 'nonexistent_xyz')).toHaveLength(0)
  })
})
