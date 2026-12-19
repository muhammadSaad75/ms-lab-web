// Kapra Corner — Admin login.
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { adminLogin } from './admin-auth'
import Logo from '../../components/shop/Logo'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (adminLogin(password)) navigate('/shop/admin/', { replace: true })
    else setError('Incorrect password. Try again.')
  }

  return (
    <div className="grid min-h-screen place-items-center bg-cream px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#D8D2C4] bg-white p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-center text-xl font-semibold">Admin sign in</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Restricted access. Authorized staff only.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="pw" className="mb-1.5 block text-sm font-medium text-charcoal">Password</label>
            <input id="pw" type="password" value={password} onChange={e => setPassword(e.target.value)} autoFocus className="min-h-12 w-full rounded-xl border border-[#D8D2C4] px-4 text-sm outline-none focus:border-forest" />
          </div>
          {error && <p role="alert" className="text-sm text-sale">{error}</p>}
          <button type="submit" className="w-full rounded-full bg-forest px-6 py-3 text-sm font-medium text-cream">Sign in</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400"><Link to="/shop/" className="hover:text-forest">← Back to store</Link></p>
      </div>
    </div>
  )
}
