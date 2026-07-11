import { ArrowLeft, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="empty-state empty-state--page">
      <SearchX size={32} aria-hidden="true" />
      <h1>Pagina non trovata</h1>
      <Link className="button button--primary" to="/">
        <ArrowLeft size={18} aria-hidden="true" />
        Torna ai pasti
      </Link>
    </section>
  )
}
