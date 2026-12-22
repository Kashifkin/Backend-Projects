import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LockKeyhole } from 'lucide-react'

export default function AccountPage({ mode = 'login' }) {
  const isRegister = mode === 'register'
  const [notice, setNotice] = useState('')
  return (
    <section className="container-page grid min-h-[570px] place-items-center py-12">
      <div className="w-full max-w-md rounded-[24px] border border-[#e0e3da] bg-white p-6 shadow-[0_20px_70px_-45px_rgba(38,61,48,.25)] sm:p-9">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e9ece3] text-[#4f6a4b]"><LockKeyhole size={22} /></span>
        <p className="eyebrow mt-6 mb-2">Welcome to Shopwave</p>
        <h1 className="text-3xl font-semibold tracking-[-.05em] text-[#263d30]">{isRegister ? 'Make yourself at home.' : 'Good to see you again.'}</h1>
        <p className="mt-2 text-sm leading-6 text-[#70796d]">{isRegister ? 'Create an account to make checkout easier.' : 'Sign in to access your account and keep things simple.'}</p>
        <form onSubmit={(e) => { e.preventDefault(); setNotice('This form is ready for UI testing. It is not connected to Django authentication yet.') }} className="mt-7 space-y-4">
          {isRegister && <div className="form-field"><label htmlFor="name">Full name</label><input id="name" required autoComplete="name" /></div>}
          <div className="form-field"><label htmlFor="email">Email address</label><input id="email" type="email" required autoComplete="email" /></div>
          <div className="form-field"><label htmlFor="password">Password</label><input id="password" type="password" required minLength={6} autoComplete={isRegister ? 'new-password' : 'current-password'} /></div>
          {notice && <p role="status" className="rounded-xl bg-[#edf0e8] p-3 text-sm leading-5 text-[#526b50]">{notice}</p>}
          <button className="btn-primary w-full">{isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
        </form>
        <p className="mt-6 text-center text-sm text-[#70796d]">{isRegister ? 'Already have an account?' : 'New around here?'} <Link className="font-semibold text-[#354c37] underline underline-offset-4" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
        <p className="mt-5 text-center text-xs leading-5 text-[#8a9185]">Authentication is a UI preview until the backend login and registration endpoints are implemented.</p>
      </div>
    </section>
  )
}
