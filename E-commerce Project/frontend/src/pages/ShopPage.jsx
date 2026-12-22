import { useEffect, useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { getProducts, getSampleProducts } from '../api/products'
import ProductGrid from '../components/ProductGrid'

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || 'All'
  const sort = searchParams.get('sort') || 'featured'

  useEffect(() => {
    let active = true
    getProducts().then((data) => { if (active) setProducts(data) }).catch(() => {
      if (active) { setProducts(getSampleProducts()); setApiError(true) }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category).filter((c) => c && c !== 'All products'))], [products])
  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const matchesSearch = `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = category === 'All' || p.category.toLowerCase() === category.toLowerCase()
      return matchesSearch && matchesCategory
    })
    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [products, search, category, sort])

  const change = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (!value || (key === 'category' && value === 'All') || (key === 'sort' && value === 'featured')) params.delete(key)
    else params.set(key, value)
    setSearchParams(params)
  }

  return (
    <section className="container-page py-10 sm:py-14">
      <div className="mb-9 border-b border-[#e0e3da] pb-8">
        <p className="eyebrow mb-3">The collection</p>
        <h1 className="text-4xl font-semibold tracking-[-.06em] text-[#263d30] sm:text-5xl">Shop all the good things.</h1>
        <p className="mt-3 max-w-xl leading-7 text-[#70796d]">Explore everyday essentials, considered accessories, and little details that make a space feel like yours.</p>
      </div>
      {apiError && <p className="mb-5 rounded-xl bg-[#edf0e8] px-4 py-3 text-sm text-[#63705f]">The product API is unavailable, so sample products are being shown.</p>}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#687264]">{loading ? 'Loading products…' : `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary py-2.5 text-sm"><SlidersHorizontal size={16} /> Filters</button>
          <select aria-label="Sort products" value={sort} onChange={(e) => change('sort', e.target.value)} className="rounded-full border border-[#d8dcd3] bg-white px-4 py-2.5 text-sm outline-none"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name A–Z</option></select>
        </div>
      </div>
      {showFilters && <div className="mb-6 rounded-2xl border border-[#e0e3da] bg-white p-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Shop by category</h2><button aria-label="Close filters" onClick={() => setShowFilters(false)}><X size={18} /></button></div><div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => change('category', item)} className={`rounded-full px-4 py-2 text-sm font-medium ${category === item ? 'bg-[#263d30] text-white' : 'bg-[#f0f2ec] text-[#53604f] hover:bg-[#e4e9df]'}`}>{item}</button>)}</div></div>}
      {(search || category !== 'All') && <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[#687264]">{search && <span>Search: “{search}”</span>}{category !== 'All' && <span>Category: {category}</span>}<button onClick={() => setSearchParams({})} className="font-semibold underline underline-offset-4">Clear filters</button></div>}
      {loading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[1,2,3,4,5,6,7,8].map((n) => <div key={n} className="animate-pulse"><div className="aspect-[4/4.7] rounded-2xl bg-[#e7e9e1]" /><div className="mt-3 h-4 w-2/3 rounded bg-[#e7e9e1]" /></div>)}</div> : <ProductGrid products={filtered} />}
    </section>
  )
}
