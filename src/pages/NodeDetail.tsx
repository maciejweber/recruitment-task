import { Link, Navigate, useParams } from 'react-router-dom'
import { useTree } from '../context/useTree'
import { findNodeByPath, calcTotalSize } from '../utils/tree'
import { formatBytes } from '../utils/format'
import Breadcrumb from '../components/Breadcrumb'

export default function NodeDetail() {
  const { tree } = useTree()
  const params = useParams()
  const nodePath = params['*'] ?? ''

  if (tree === null) return <Navigate to="/" replace />

  const segments = nodePath.split('/').filter(Boolean)
  const pathSegments = segments.length > 0 && segments[0] === tree.name
    ? segments.slice(1)
    : segments
  const node = pathSegments.length === 0
    ? tree
    : findNodeByPath(tree, pathSegments)

  if (node === null) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-zinc-400">
        <p className="text-lg">Node not found: <code className="text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded">{nodePath}</code></p>
        <Link to="/tree" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">
          ← Back to tree
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-800 px-6 py-3">
        <Breadcrumb path={nodePath} />
      </header>

      <main className="flex-1 p-6 max-w-2xl w-full mx-auto">
        {node.type === 'file' ? (
          <FileDetail name={node.name} size={node.size} path={nodePath} />
        ) : (
          <FolderDetail
            name={node.name}
            totalSize={calcTotalSize(node)}
            children={node.children}
            path={nodePath}
          />
        )}
      </main>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-4 py-2 border-b border-zinc-800 text-sm">
      <span className="text-zinc-500 w-32 shrink-0">{label}</span>
      <span className="text-zinc-100 font-mono break-all">{value}</span>
    </div>
  )
}

function FileDetail({ name, size, path }: { name: string; size: number; path: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <span className="text-2xl">📄</span>
        <h1 className="text-xl font-semibold text-white">{name}</h1>
      </div>
      <div className="flex flex-col">
        <Row label="Name" value={name} />
        <Row label="Size" value={formatBytes(size)} />
        <Row label="Path" value={path} />
      </div>
    </div>
  )
}

function FolderDetail({
  name,
  totalSize,
  children,
  path,
}: {
  name: string
  totalSize: number
  children: import('../types/tree').TreeNode[]
  path: string
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <span className="text-2xl">📁</span>
        <h1 className="text-xl font-semibold text-white">{name}</h1>
      </div>
      <div className="flex flex-col mb-8">
        <Row label="Name" value={name} />
        <Row label="Children" value={String(children.length)} />
        <Row label="Total size" value={formatBytes(totalSize)} />
        <Row label="Path" value={path} />
      </div>

      {children.length > 0 && (
        <>
          <h2 className="text-sm font-medium text-zinc-400 mb-2 uppercase tracking-wide">Contents</h2>
          <ul className="flex flex-col gap-1">
            {children.map((child) => {
              const childPath = `${path}/${child.name}`
              return (
                <li key={child.name}>
                  <Link
                    to={`/tree/${childPath}`}
                    className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-zinc-800 transition-colors text-sm"
                  >
                    <span>{child.type === 'file' ? '📄' : '📁'}</span>
                    <span className="text-zinc-100">{child.name}</span>
                    {child.type === 'file' && (
                      <span className="ml-auto text-zinc-500 font-mono text-xs">{formatBytes(child.size)}</span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

