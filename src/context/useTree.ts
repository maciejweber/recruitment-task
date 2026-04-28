import { createContext, useContext } from 'react'
import type { TreeNode } from '../types/tree'

export interface TreeContextValue {
  tree: TreeNode | null
  setTree: (tree: TreeNode | null) => void
}

export const TreeContext = createContext<TreeContextValue | null>(null)

export function useTree(): TreeContextValue {
  const ctx = useContext(TreeContext)
  if (ctx === null) {
    throw new Error('useTree must be used inside TreeProvider')
  }
  return ctx
}
