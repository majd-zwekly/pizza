import { FiBarChart2, FiClipboard, FiHome, FiLogOut, FiMenu, FiStar, FiX } from 'react-icons/fi'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { signOut } from '../server/authService.js'

const navigation = [
    { label: 'Overview', to: '/admin', icon: FiHome, end: true },
    { label: 'Recent orders', to: '/admin/orders', icon: FiClipboard },
    { label: 'Pizza menu', to: '/admin/meals', icon: FiStar },
    { label: 'Sales & history', to: '/admin/sales', icon: FiBarChart2 },
]

function AdminLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    async function handleSignOut() {
        await signOut()
        window.location.assign('/')
    }

    return (
        <div className="admin-shell min-h-screen bg-stone-100 text-slate-900">
            <button
                type="button"
                onClick={() => setIsSidebarOpen((open) => !open)}
                aria-label={isSidebarOpen ? 'Close admin navigation' : 'Open admin navigation'}
                className="fixed left-4 top-4 z-50 grid size-11 place-items-center rounded-lg bg-slate-950 text-white shadow-lg lg:hidden"
            >
                {isSidebarOpen ? <FiX size={21} /> : <FiMenu size={21} />}
            </button>
            <aside className={`group fixed inset-y-0 left-0 z-40 w-72 bg-slate-950 px-5 py-7 text-white transition-transform lg:w-20 lg:px-3 lg:py-5 lg:translate-x-0 lg:transition-[width,transform] lg:duration-300 lg:hover:w-72 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-center border-b border-white/10 pb-5 lg:justify-start lg:group-hover:justify-center">
                    <Link to="/admin" onClick={() => setIsSidebarOpen(false)} aria-label="Admin dashboard" title="Admin dashboard" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xl font-black text-white shadow-lg"><span>P<span className="text-lime-300">D</span></span><span className="max-w-40 overflow-hidden whitespace-nowrap text-base transition-all duration-200 lg:max-w-0 lg:opacity-0 lg:group-hover:max-w-40 lg:group-hover:opacity-100">Admin</span></Link>
                </div>
                <nav className="mt-8 space-y-3" aria-label="Admin navigation">
                    {navigation.map(({ label, to, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            onClick={() => setIsSidebarOpen(false)}
                            aria-label={label}
                            title={label}
                            className={({ isActive }) => `relative flex items-center justify-center gap-3 rounded-lg px-3 py-3 font-semibold transition lg:group-hover:justify-start ${isActive ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
                        >
                            <Icon size={19} className="shrink-0" />
                            <span className="max-w-40 overflow-hidden whitespace-nowrap transition-all duration-200 lg:max-w-0 lg:opacity-0 lg:group-hover:max-w-40 lg:group-hover:opacity-100">{label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="absolute inset-x-3 bottom-7 space-y-3 border-t border-white/10 pt-5">
                    <Link to="/" aria-label="Public website" title="Public website" className="flex items-center justify-center gap-3 rounded-lg px-3 py-3 font-semibold text-white/70 hover:bg-white/10 hover:text-white lg:group-hover:justify-start"><FiHome size={19} className="shrink-0" /><span className="max-w-40 overflow-hidden whitespace-nowrap transition-all duration-200 lg:max-w-0 lg:opacity-0 lg:group-hover:max-w-40 lg:group-hover:opacity-100">Public website</span></Link>
                    <button type="button" onClick={handleSignOut} aria-label="Sign out" title="Sign out" className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-3 text-left font-semibold text-white/70 hover:bg-white/10 hover:text-white lg:group-hover:justify-start"><FiLogOut size={19} className="shrink-0" /><span className="max-w-40 overflow-hidden whitespace-nowrap transition-all duration-200 lg:max-w-0 lg:opacity-0 lg:group-hover:max-w-40 lg:group-hover:opacity-100">Sign out</span></button>
                </div>
            </aside>
            <main className="min-h-screen lg:pl-20">
                <Outlet />
            </main>
        </div>
    )
}

export default AdminLayout
