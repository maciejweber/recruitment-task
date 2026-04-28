import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { TreeNode } from '../types/tree'
import { TreeContext } from './useTree'

const STORAGE_KEY = 'filetree_data'

function loadFromStorage(): TreeNode | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    return JSON.parse(raw) as TreeNode
  } catch {
    return null
  }
}

export function TreeProvider({ children }: { children: ReactNode }) {
  const [tree, setTreeState] = useState<TreeNode | null>(loadFromStorage)

  useEffect(() => {
    if (tree === null) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tree))
    }
  }, [tree])

  function setTree(next: TreeNode | null) {
    setTreeState(next)
  }

  return (
    <TreeContext.Provider value={{ tree, setTree }}>
      {children}
    </TreeContext.Provider>
  )
}
