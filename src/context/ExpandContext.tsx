import { useState, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { ExpandContext } from './useExpand'

const STORAGE_KEY = 'filetree_expand'

function loadExpand(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return new Set()
    return new Set(JSON.parse(raw) as string[])
  } catch {
    return new Set()
  }
}

export function ExpandProvider({ children }: { children: ReactNode }) {
  const [openPaths, setOpenPaths] = useState<Set<string>>(loadExpand)

  // Stable - uses functional updater, no deps needed
  const togglePath = useCallback((path: string) => {
    setOpenPaths((prev) => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
      return next
    })
  }, [])

  // Recreated when openPaths changes, stable otherwise
  const isOpen = useCallback((path: string) => openPaths.has(path), [openPaths])

  // Stable - no deps
  const clearAll = useCallback(() => {
    setOpenPaths(new Set())
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const value = useMemo(
    () => ({ isOpen, togglePath, clearAll }),
    [isOpen, togglePath, clearAll],
  )

  return <ExpandContext.Provider value={value}>{children}</ExpandContext.Provider>
}
