import { Link, useParams } from 'react-router-dom'
import type { TreeNode } from '../types/tree'
import { useExpand } from '../context/useExpand'

interface Props {
  node: TreeNode
  path: string
}

export default function TreeItem({ node, path }: Props) {
  const { isOpen, togglePath } = useExpand()
  const params = useParams()
  const activePath = params['*'] ?? ''

  if (node.type === 'file') {
    const isActive = activePath === path
    return (
      <li>
        <Link
          to={`/tree/${path}`}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-sm hover:bg-zinc-800 transition-colors ${
            isActive ? 'text-indigo-400 bg-zinc-800' : 'text-zinc-300'
          }`}
        >
          <span className="text-zinc-500 select-none">📄</span>
          {node.name}
        </Link>
      </li>
    )
  }

  const isActive = activePath === path
  return (
    <li>
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => togglePath(path)}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded text-sm w-full text-left hover:bg-zinc-800 transition-colors group"
        >
          <span className="text-zinc-500 select-none w-4 text-center">
            {isOpen(path) ? '▾' : '▸'}
          </span>
          <Link
            to={`/tree/${path}`}
            onClick={(e) => e.stopPropagation()}
            className={`hover:text-white transition-colors ${
              isActive ? 'text-indigo-400' : 'text-zinc-200'
            }`}
          >
            {node.name}
          </Link>
          <span className="text-zinc-600 text-xs select-none">
            {node.children.length === 0
              ? 'empty'
              : `${node.children.length} item${node.children.length === 1 ? '' : 's'}`}
          </span>
        </button>
      </div>
      {isOpen(path) && node.children.length > 0 && (
        <ul className="ml-4 border-l border-zinc-800 pl-2 mt-0.5 flex flex-col gap-0.5">
          {node.children.map((child) => (
            <TreeItem
              key={child.name}
              node={child}
              path={`${path}/${child.name}`}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
