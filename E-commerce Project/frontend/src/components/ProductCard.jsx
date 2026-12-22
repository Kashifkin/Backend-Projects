import { ArrowUpRight, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0))

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart()
  return (
    <article className="product-card group min-w-0">
      <Link to={`/products/${product.id}`} className="product-image relative block">
        <img src={product.image || 'https://placehold.co/700x820/e9ece3/52644f?text=Shopwave'} alt={product.name} loading={index > 3 ? 'lazy' : 'eager'} />
        {index === 0 && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#344338]">Customer favourite</span>}
        <span className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-white text-[#263d30] opacity-0 shadow-sm transition group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={19} /></span>
      </Link>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          <p className="mb-1 text-[11px] uppercase tracking-[.12em] text-[#7a8477]">{product.category}</p>
          <Link to={`/products/${product.id}`} className="line-clamp-2 font-semibold text-[#29352b] hover:text-[#668365]">{product.name}</Link>
          <p className="mt-1.5 text-sm font-bold text-[#29352b]">{money(product.price)}</p>
        </div>
        <button onClick={() => addToCart(product)} disabled={product.stock < 1} className="mt-5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dce0d6] bg-white text-[#344338] transition hover:bg-[#263d30] hover:text-white disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Add ${product.name} to cart`} title="Add to cart">
          <ShoppingBag size={17} />
        </button>
      </div>
    </article>
  )
}
