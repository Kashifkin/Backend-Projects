import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function SiteLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-[#263d30] px-4 py-2 text-center text-xs font-medium tracking-wide text-white">
        Thoughtful finds for everyday living · Discover something lovely
      </div>
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
