import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../api/products'
import { useCart } from '../context/CartContext'

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0))

export default function ProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    let active = true
    setLoading(true)
    getProductById(id).then((item) => { if (active) setProduct(item) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <div className="container-page py-20 text-center text-[#70796d]">Loading product…</div>
  if (!product) return <div className="container-page py-20 text-center"><h1 className="text-2xl font-semibold">We couldn't find that product.</h1><Link to="/shop" className="btn-primary mt-5">Back to shop</Link></div>

  const inStock = product.stock > 0
  return (
    <section className="container-page py-8 sm:py-12">
      <Link to="/shop" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#657060] hover:text-[#263d30]"><ArrowLeft size={16} /> Back to shop</Link>
      <div className="grid gap-8 md:grid-cols-2 md:gap-14">
        <div className="overflow-hidden rounded-[24px] bg-[#eeeee7]"><img src={product.image || 'https://placehold.co/900x1050/e9ece3/52644f?text=Shopwave'} alt={product.name} className="aspect-[4/4.8] h-full w-full object-cover" /></div>
        <div className="flex flex-col justify-center py-3">
          <p className="eyebrow mb-3">{product.category}</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-[-.06em] text-[#263d30] sm:text-5xl">{product.name}</h1>
          <p className="mt-5 text-2xl font-semibold text-[#354b38]">{money(product.price)}</p>
          <p className="mt-5 max-w-xl leading-7 text-[#697366]">{product.description}</p>
          <p className={`mt-5 flex items-center gap-2 text-sm font-semibold ${inStock ? 'text-[#52714f]' : 'text-red-700'}`}><span className={`h-2 w-2 rounded-full ${inStock ? 'bg-[#6f936b]' : 'bg-red-600'}`} />{inStock ? `${product.stock} available` : 'Currently out of stock'}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center rounded-full border border-[#d8dcd3] bg-white"><button aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="grid h-12 w-11 place-items-center"><Minus size={16} /></button><span className="w-7 text-center text-sm font-semibold">{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))} className="grid h-12 w-11 place-items-center"><Plus size={16} /></button></div>
            <button disabled={!inStock} onClick={() => { addToCart(product, quantity); setAdded(true); window.setTimeout(() => setAdded(false), 1800) }} className="btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50">{added ? <><Check size={18} /> Added to cart</> : <><ShoppingBag size={18} /> Add to cart</>}</button>
          </div>
          <div className="mt-8 border-t border-[#e0e3da] pt-5"><p className="flex items-center gap-2 text-sm text-[#697366]"><Truck size={18} /> Delivery options shown at checkout.</p><p className="mt-3 text-xs leading-5 text-[#8a9185]">Product availability is based on the stock returned by your store API.</p></div>
        </div>
      </div>
    </section>
  )
}
