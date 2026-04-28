# FileTree Explorer

**Recruitment task - Maciej Weber**

A small tool for exploring JSON file tree structures. Paste or upload a JSON file, browse the tree, and search across all nodes.

## Requirements

Node.js 22+

## Getting started

```bash
npm install && npm run dev
```

Then open `http://localhost:5173`. There are a few sample JSON files in `fixtures/` you can upload to try it out.

To run the test suite:

```bash
npm test
```

## Input format

```json
{
  "name": "root",
  "type": "folder",
  "children": [
    { "name": "index.ts", "type": "file", "size": 1024 },
    {
      "name": "components",
      "type": "folder",
      "children": [
        { "name": "Button.tsx", "type": "file", "size": 512 }
      ]
    }
  ]
}
```

Arbitrary nesting depth is supported.

---

## Architectural decisions

### URL routing for nested paths

The node detail route is `/tree/*` (splat) rather than `/tree/:nodePath`.

File paths like `src/components/Button.tsx` contain slashes, which would break a regular named parameter. The obvious workaround is `encodeURIComponent` or base64, but then URLs become unreadable and you need to decode on every access.

With a splat route, `useParams()['*']` just gives you `src/components/Button.tsx` as-is. No encoding, no decoding, URLs stay readable.

### Where data lives

The tree JSON is stored in `localStorage` via `TreeContext`. The URL would work in theory, but a real-world tree can easily be 50–100 KB - way over the ~2 KB practical URL limit. `sessionStorage` was ruled out because the data should survive closing and reopening a tab.

The context initializes with a lazy `useState` initializer so `localStorage` is only read once on mount. There's a `try/catch` around the read that handles both corrupted JSON and blocked storage (e.g. private browsing) - in either case the app just redirects to `/`.

### Search in the URL

Search query goes into a URL param (`/tree?q=Button`) rather than component state. That way search results survive a refresh and the URL is shareable. `SearchBar` uses `useSearchParams` and debounces URL writes by 250ms with `replace: true` so typing doesn't spam the browser history.

### Input validation

`assertTreeNode` on the home page validates the full tree on load, not just `JSON.parse`. It recursively checks names, types, that folders have a `children` array and files have a numeric `size`. Once the data is in the system, all downstream utilities can trust the types completely.

### Expand/collapse persistence

Folder open/closed state is in a separate `ExpandContext`, synced to `localStorage` as an array of open paths. `TreeItem` components use `isOpen(path)` and `togglePath(path)` from the context instead of local state, so the expand state persists across navigation and refreshes.

A few notes on the implementation:
- `togglePath` and `clearAll` use `useCallback` with empty deps - they use functional state updaters so they don't depend on the current state snapshot
- `isOpen` uses `useCallback([openPaths])` so it only recreates when the set of open paths actually changes
- the context value is wrapped in `useMemo` to keep referential equality between renders

When a new tree is loaded or cleared, `clearAll()` runs first so you don't end up with stale paths from a previous tree.

---

## What I'd add with more time

- **Virtualisation** - rendering 10k+ nodes into the DOM gets slow. `@tanstack/react-virtual` would solve this.
- **Keyboard navigation** - `aria-expanded`, proper focus management, full keyboard operability.
- **Zod validation** - `assertTreeNode` is hand-rolled and works, but Zod would give better error messages and be easier to extend.

---

## Known limitations

- **No virtualisation** - the full tree is in the DOM. Performance drops noticeably above a few thousand nodes.
- **Validation stack depth** - `assertTreeNode` is recursive, so a tree deeper than ~1000 levels would overflow. Not a concern for real-world inputs.
- **File size is required** - the schema requires `size: number` on every file node. JSON trees without sizes will fail validation.
- **Slashes in node names** - file paths are split on `/` to traverse the tree. A node with a literal `/` in its `name` (impossible on real filesystems, but valid JSON) would result in a 404 on the detail view.
