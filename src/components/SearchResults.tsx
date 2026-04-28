import { Link } from 'react-router-dom'
import { searchNodes } from '../utils/tree'
import type { TreeNode } from '../types/tree'

interface Props {
  root: TreeNode
  query: string
}

export default function SearchResults({ root, query }: Props) {
  const results = searchNodes(root, query)

  if (results.length === 0) {
    return (
      <p className="text-zinc-500 text-sm px-2 py-4">
        No results for <span className="text-zinc-300">"{query}"</span>
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-1">
      {results.map(({ node, path }) => (
        <li key={path}>
          <Link
            to={`/tree/${path}`}
            className="flex flex-col px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors group"
          >
            <span className="text-zinc-100 text-sm font-medium group-hover:text-white">
              {node.type === 'file' ? '📄' : '📁'} {node.name}
            </span>
            <span className="text-zinc-500 text-xs font-mono mt-0.5">{path}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
