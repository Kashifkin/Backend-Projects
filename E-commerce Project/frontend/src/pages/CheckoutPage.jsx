import { useState } from 'react'
import { ArrowLeft, CheckCircle2, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0))

export default function CheckoutPage() {
  const { items, subtotal } = useCart()
  const [submitted, setSubmitted] = useState(false)
  if (!items.length) return <section className="container-page py-20 text-center"><h1 className="text-3xl font-semibold text-[#263d30]">Nothing to check out yet.</h1><p className="mt-3 text-[#70796d]">Add a few items to your bag first.</p><Link to="/shop" className="btn-primary mt-6">Browse products</Link></section>
  if (submitted) return <section className="container-page py-20 text-center"><CheckCircle2 size={50} className="mx-auto text-[#63815d]" /><h1 className="mt-5 text-3xl font-semibold text-[#263d30]">Checkout demo complete</h1><p className="mx-auto mt-3 max-w-lg leading-7 text-[#70796d]">This was only a frontend demonstration. No order was placed and no payment was taken. We can connect this form once your Django order API is ready.</p><Link to="/shop" className="btn-primary mt-6">Back to shopping</Link></section>
  return (
    <section className="container-page py-10 sm:py-14">
      <Link to="/cart" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#657060]"><ArrowLeft size={16} /> Back to bag</Link>
      <p className="eyebrow mb-3">Almost yours</p><h1 className="text-4xl font-semibold tracking-[-.06em] text-[#263d30] sm:text-5xl">Checkout.</h1>
      <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }} className="rounded-[22px] border border-[#e0e3da] bg-white p-5 sm:p-8">
          <div className="mb-6 flex items-center gap-2"><LockKeyhole size={18} className="text-[#5e7957]" /><h2 className="text-xl font-semibold">Delivery details</h2></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="form-field"><label htmlFor="firstName">First name</label><input id="firstName" required autoComplete="given-name" /></div>
            <div className="form-field"><label htmlFor="lastName">Last name</label><input id="lastName" required autoComplete="family-name" /></div>
            <div className="form-field sm:col-span-2"><label htmlFor="email">Email address</label><input id="email" type="email" required autoComplete="email" /></div>
            <div className="form-field sm:col-span-2"><label htmlFor="address">Street address</label><input id="address" required autoComplete="street-address" /></div>
            <div className="form-field"><label htmlFor="city">City</label><input id="city" required autoComplete="address-level2" /></div>
            <div className="form-field"><label htmlFor="postal">Postal code</label><input id="postal" required autoComplete="postal-code" /></div>
            <div className="form-field sm:col-span-2"><label htmlFor="country">Country</label><select id="country" defaultValue="Pakistan" required><option>Pakistan</option><option>United States</option><option>United Kingdom</option><option>United Arab Emirates</option><option>Canada</option><option>Other</option></select></div>
          </div>
          <div className="mt-7 rounded-xl bg-[#f0f2ec] p-4 text-sm leading-6 text-[#657060]">Demo checkout only: this form does not submit personal details to a server, place an order, or process payment.</div>
          <button className="btn-primary mt-6 w-full sm:w-auto">Preview checkout complete</button>
        </form>
        <aside className="h-fit rounded-[22px] bg-[#e9ece3] p-6">
          <h2 className="text-xl font-semibold text-[#263d30]">Your order</h2>
          <div className="mt-5 space-y-4">{items.map((item) => <div key={item.id} className="flex items-center gap-3"><img src={item.image} alt="" className="h-14 w-12 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.name}</p><p className="text-xs text-[#758070]">Qty {item.quantity}</p></div><p className="text-sm font-semibold">{money(item.price * item.quantity)}</p></div>)}</div>
          <div className="my-5 border-t border-[#d3d9cd]" /><div className="flex justify-between text-sm text-[#657060]"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="mt-3 flex justify-between text-sm text-[#657060]"><span>Shipping</span><span>Not calculated</span></div><div className="my-5 border-t border-[#d3d9cd]" /><div className="flex justify-between font-bold text-[#263d30]"><span>Total estimate</span><span>{money(subtotal)}</span></div>
        </aside>
      </div>
    </section>
  )
}
