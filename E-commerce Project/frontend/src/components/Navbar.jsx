import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingBag, X, UserRound } from 'lucide-react'
import { useCart } from '../context/CartContext'

const navClass = ({ isActive }) => `text-sm font-medium transition hover:text-[#56745a] ${isActive ? 'text-[#56745a]' : 'text-[#414940]'}`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const { itemCount } = useCart()

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/shop${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`)
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7e8e1] bg-[#f7f6f2]/95 backdrop-blur">
      <div className="container-page flex h-[76px] items-center justify-between gap-5">
        <button className="md:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link to="/" className="shrink-0 text-[1.55rem] font-black tracking-[-.07em] text-[#263d30]">
          shopwave<span className="text-[#a3b69a]">.</span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navClass}>Home</NavLink>
          <NavLink to="/shop" className={navClass}>Shop all</NavLink>
          <a href="/#story" className="text-sm font-medium text-[#414940] transition hover:text-[#56745a]">Our story</a>
        </nav>
        <form onSubmit={submitSearch} className="hidden max-w-[250px] flex-1 items-center gap-2 rounded-full border border-[#e0e2d9] bg-white px-3 py-2 lg:flex">
          <Search size={16} className="text-[#727b70]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" placeholder="Search products..." className="w-full bg-transparent text-sm outline-none" />
        </form>
        <div className="flex items-center gap-4">
          <Link to="/login" aria-label="Account" className="hidden text-[#344338] hover:text-[#6c876b] sm:block"><UserRound size={21} /></Link>
          <Link to="/cart" aria-label={`Shopping cart with ${itemCount} items`} className="relative text-[#344338] hover:text-[#6c876b]">
            <ShoppingBag size={22} />
            {itemCount > 0 && <span className="absolute -right-2 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#263d30] px-1 text-[10px] font-bold text-white">{itemCount}</span>}
          </Link>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-[#e7e8e1] bg-[#f7f6f2] p-4 md:hidden">
          <form onSubmit={submitSearch} className="mb-4 flex items-center gap-2 rounded-xl border border-[#e0e2d9] bg-white px-3 py-2.5">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." aria-label="Search products" className="w-full bg-transparent text-sm outline-none" />
          </form>
          <nav className="flex flex-col gap-4">
            <NavLink onClick={() => setMenuOpen(false)} to="/" className={navClass}>Home</NavLink>
            <NavLink onClick={() => setMenuOpen(false)} to="/shop" className={navClass}>Shop all</NavLink>
            <NavLink onClick={() => setMenuOpen(false)} to="/login" className={navClass}>My account</NavLink>
          </nav>
        </div>
      )}
    </header>
  )
}
