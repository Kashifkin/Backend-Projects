import { ArrowUpRight, Instagram, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#e9ece3]">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr]">
        <div>
          <Link to="/" className="text-2xl font-black tracking-[-.07em] text-[#263d30]">shopwave<span className="text-[#91a88b]">.</span></Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-[#5f695d]">Good things for your everyday. Discover useful, beautiful pieces made to fit your life.</p>
          <a href="mailto:hello@shopwave.example" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#263d30]"><Mail size={16} /> hello@shopwave.example</a>
        </div>
        <div>
          <h3 className="font-bold text-[#263d30]">Explore</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#5f695d]">
            <Link to="/shop" className="hover:text-[#263d30]">Shop all</Link>
            <Link to="/cart" className="hover:text-[#263d30]">Your cart</Link>
            <Link to="/login" className="hover:text-[#263d30]">Your account</Link>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-[#263d30]">Stay in the loop</h3>
          <p className="mt-3 text-sm leading-6 text-[#5f695d]">New finds and little updates, occasionally.</p>
          <form className="mt-4 flex rounded-full border border-[#d3d9cd] bg-white p-1" onSubmit={(e) => { e.preventDefault(); window.alert('Thanks! Newsletter signup will be connected when a backend endpoint is ready.') }}>
            <input type="email" required aria-label="Email for newsletter" placeholder="Your email address" className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none" />
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#263d30] text-white" aria-label="Subscribe"><ArrowUpRight size={18} /></button>
          </form>
          <div className="mt-4 flex gap-3 text-[#53674f]"><Instagram size={18} /><span className="text-xs">Find us on social</span></div>
        </div>
      </div>
      <div className="border-t border-[#d9ded3]">
        <div className="container-page flex flex-col justify-between gap-2 py-4 text-xs text-[#6a7367] sm:flex-row">
          <span>© {new Date().getFullYear()} Shopwave. All rights reserved.</span>
          <span>Made for everyday moments.</span>
        </div>
      </div>
    </footer>
  )
}
