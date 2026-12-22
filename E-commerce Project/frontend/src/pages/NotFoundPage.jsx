import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return <section className="container-page grid min-h-[420px] place-items-center py-16 text-center"><div><p className="eyebrow mb-3">404 · Wrong turn</p><h1 className="text-4xl font-semibold tracking-[-.06em] text-[#263d30]">This page wandered off.</h1><p className="mt-3 text-[#70796d]">Let's get you back to the good stuff.</p><Link to="/" className="btn-primary mt-6"><ArrowLeft size={16} /> Back home</Link></div></section>
}
