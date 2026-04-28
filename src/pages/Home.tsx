import { useState, useRef } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTree } from '../context/useTree'
import { useExpand } from '../context/useExpand'
import type { TreeNode } from '../types/tree'

function parseTree(raw: string): TreeNode {
  const parsed: unknown = JSON.parse(raw)
  assertTreeNode(parsed)
  return parsed
}

function assertTreeNode(value: unknown): asserts value is TreeNode {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Root must be an object')
  }
  const obj = value as Record<string, unknown>
  if (typeof obj['name'] !== 'string' || obj['name'] === '') {
    throw new Error('Each node must have a non-empty "name" string')
  }
  if (obj['type'] !== 'file' && obj['type'] !== 'folder') {
    throw new Error(`Invalid type "${String(obj['type'])}" - must be "file" or "folder"`)
  }
  if (obj['type'] === 'file') {
    if (typeof obj['size'] !== 'number') {
      throw new Error(`File "${obj['name']}" must have a numeric "size"`)
    }
  } else {
    if (!Array.isArray(obj['children'])) {
      throw new Error(`Folder "${obj['name']}" must have a "children" array`)
    }
    for (const child of obj['children'] as unknown[]) {
      assertTreeNode(child)
    }
  }
}

export default function Home() {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { setTree } = useTree()
  const { clearAll } = useExpand()
  const navigate = useNavigate()

  function submit(raw: string) {
    try {
      const tree = parseTree(raw)
      clearAll()
      setTree(tree)
      navigate('/tree')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    submit(text)
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    const reader = new FileReader()
    reader.onload = () => {
      submit(reader.result as string)
    }
    reader.readAsText(file)
    // reset so same file can be re-uploaded
    e.target.value = ''
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-semibold text-white mb-1">FileTree Explorer</h1>
        <p className="text-zinc-400 text-sm mb-6">Paste or upload a JSON file tree to visualize it.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setError(null) }}
            placeholder={'{\n  "name": "root",\n  "type": "folder",\n  "children": []\n}'}
            spellCheck={false}
            rows={14}
            className="w-full rounded-md bg-zinc-900 border border-zinc-700 text-zinc-100 font-mono text-sm p-4 resize-y focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600"
          />

          {error && (
            <p role="alert" className="text-red-400 text-sm bg-red-950/40 border border-red-800 rounded px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={text.trim() === ''}
              className="px-5 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Load tree
            </button>

            <span className="text-zinc-500 text-sm">or</span>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2 rounded-md border border-zinc-600 text-zinc-300 text-sm font-medium hover:border-zinc-400 hover:text-white transition-colors"
            >
              Upload .json
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </form>
      </div>
    </div>
  )
}

