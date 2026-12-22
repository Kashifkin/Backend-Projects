import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0))

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart } = useCart()
  return (
    <section className="container-page py-10 sm:py-14">
      <p className="eyebrow mb-3">Your picks</p>
      <h1 className="text-4xl font-semibold tracking-[-.06em] text-[#263d30] sm:text-5xl">Your shopping bag.</h1>
      {items.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-dashed border-[#d6dbd0] bg-white/60 px-6 py-16 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e9ece3] text-[#526b50]"><ShoppingBag size={27} /></span>
          <h2 className="mt-5 text-xl font-semibold">Your bag is taking a little breather.</h2><p className="mt-2 text-sm text-[#70796d]">Find something lovely and it'll show up here.</p><Link to="/shop" className="btn-primary mt-6">Explore the shop <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="divide-y divide-[#e0e3da] rounded-[22px] border border-[#e0e3da] bg-white px-4 sm:px-6">
            {items.map((item) => (
              <article key={item.id} className="flex gap-4 py-5 sm:gap-5">
                <Link to={`/products/${item.id}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#eeeee7] sm:h-32 sm:w-28"><img src={item.image || 'https://placehold.co/300x350/e9ece3/52644f?text=Shopwave'} alt={item.name} className="h-full w-full object-cover" /></Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0"><Link to={`/products/${item.id}`} className="font-semibold text-[#29352b] hover:text-[#668365]">{item.name}</Link><p className="mt-1 text-sm text-[#758070]">{money(item.price)} each</p><button onClick={() => removeFromCart(item.id)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8b5b50] hover:text-red-700"><Trash2 size={13} /> Remove</button></div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end"><div className="flex items-center rounded-full border border-[#d8dcd3]"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid h-8 w-8 place-items-center"><Minus size={13} /></button><span className="w-6 text-center text-xs font-semibold">{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid h-8 w-8 place-items-center"><Plus size={13} /></button></div><p className="font-bold text-[#29352b]">{money(item.price * item.quantity)}</p></div>
                </div>
              </article>
            ))}
          </div>
          <aside className="h-fit rounded-[22px] bg-[#e9ece3] p-6">
            <h2 className="text-xl font-semibold text-[#263d30]">Order summary</h2>
            <div className="mt-6 flex justify-between text-sm text-[#657060]"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="mt-3 flex justify-between text-sm text-[#657060]"><span>Shipping</span><span>Calculated later</span></div>
            <div className="my-5 border-t border-[#d3d9cd]" />
            <div className="flex justify-between font-bold text-[#263d30]"><span>Estimated total</span><span>{money(subtotal)}</span></div>
            <p className="mt-3 text-xs leading-5 text-[#758070]">Shipping, taxes, and payment will be confirmed when checkout is connected to the backend.</p>
            <Link to="/checkout" className="btn-primary mt-6 w-full">Continue to checkout <ArrowRight size={17} /></Link>
            <Link to="/shop" className="mt-4 block text-center text-sm font-semibold text-[#53674f] underline underline-offset-4">Keep exploring</Link>
          </aside>
        </div>
      )}
    </section>
  )
}
