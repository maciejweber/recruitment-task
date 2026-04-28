import { Link } from 'react-router-dom'

interface Props {
  path: string
}

export default function Breadcrumb({ path }: Props) {
  const segments = path.split('/')
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-zinc-500 flex-wrap">
      <Link to="/tree" className="hover:text-white transition-colors">
        ~
      </Link>
      {segments.map((segment, index) => {
        const segmentPath = segments.slice(0, index + 1).join('/')
        const isLast = index === segments.length - 1
        return (
          <span key={segmentPath} className="flex items-center gap-1">
            <span className="select-none">/</span>
            {isLast ? (
              <span className="text-zinc-200">{segment}</span>
            ) : (
              <Link
                to={`/tree/${segmentPath}`}
                className="hover:text-white transition-colors"
              >
                {segment}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
