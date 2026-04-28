import { createContext, useContext } from 'react'

export interface ExpandContextValue {
  isOpen: (path: string) => boolean
  togglePath: (path: string) => void
  clearAll: () => void
}

export const ExpandContext = createContext<ExpandContextValue | null>(null)

export function useExpand(): ExpandContextValue {
  const ctx = useContext(ExpandContext)
  if (ctx === null) throw new Error('useExpand must be used inside ExpandProvider')
  return ctx
}
