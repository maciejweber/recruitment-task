import { useSearchParams, Navigate, Link } from 'react-router-dom'
import { useTree } from '../context/useTree'
import { useExpand } from '../context/useExpand'
import SearchBar from '../components/SearchBar'
import SearchResults from '../components/SearchResults'
import TreeItem from '../components/TreeItem'

export default function TreeView() {
  const { tree, setTree } = useTree()
  const { clearAll } = useExpand()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''

  if (tree === null) return <Navigate to="/" replace />

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="text-zinc-400 text-sm hover:text-white transition-colors">
          ← New tree
        </Link>
        <div className="flex-1 max-w-md">
          <SearchBar />
        </div>
        <button
          type="button"
          onClick={() => { clearAll(); setTree(null) }}
          className="text-zinc-500 text-sm hover:text-red-400 transition-colors"
        >
          Clear
        </button>
      </header>

      {/* Body */}
      <main className="flex-1 p-6 max-w-3xl w-full mx-auto">
        {query !== '' ? (
          <>
            <p className="text-zinc-500 text-xs mb-3">
              Search results for <span className="text-zinc-300">"{query}"</span>
            </p>
            <SearchResults root={tree} query={query} />
          </>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {tree.type === 'folder' &&
              tree.children.map((child) => (
                <TreeItem
                  key={child.name}
                  node={child}
                  path={`${tree.name}/${child.name}`}
                />
              ))}
          </ul>
        )}
      </main>
    </div>
  )
}

