import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface PageHeaderProps {
  title: string
  backTo?: string
  backLabel?: string
  meta?: string
  actions?: ReactNode
}

export function PageHeader({
  title,
  backTo,
  backLabel = 'Indietro',
  meta,
  actions,
}: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        {backTo !== undefined && (
          <Link className="icon-button page-header__back" to={backTo} aria-label={backLabel} title={backLabel}>
            <ArrowLeft size={21} aria-hidden="true" />
          </Link>
        )}
        <div className="page-header__copy">
          <h1>{title}</h1>
          {meta !== undefined && <p className="page-header__meta">{meta}</p>}
        </div>
      </div>
      {actions !== undefined && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}
