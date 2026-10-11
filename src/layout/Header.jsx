import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiMenu, FiMoon, FiPhoneCall, FiSettings, FiShoppingCart, FiSun, FiUser, FiX } from 'react-icons/fi'
import { Link, NavLink } from 'react-router-dom'
import CallUnavailableDialog from '../components/CallUnavailableDialog.jsx'
import { getCart } from '../server/cartService.js'
import { useAuth } from '../hooks/useAuth.js'
import supabase from '../server/supabaseClient.js'
import { useTheme } from '../hooks/useTheme.js'

const navItems = [
	{ label: 'Home', href: '/' },
	{ label: 'About', href: '/about' },
	{ label: 'Menu', href: '/menu' },
	{ label: 'Log in', href: '/auth' },
]

function handleCallClick(event, setIsCallUnavailableOpen) {
	event.preventDefault()
	setIsCallUnavailableOpen(true)
}

function Header() {
	const [isMenuOpen, setIsMenuOpen] = useState(false)
	const [cartCount, setCartCount] = useState(0)
	const [isAdmin, setIsAdmin] = useState(false)
	const [isCallUnavailableOpen, setIsCallUnavailableOpen] = useState(false)
	const { session } = useAuth()
	const { theme, toggleTheme } = useTheme()

	useEffect(() => {
		const updateCartCount = () => setCartCount(getCart().reduce((total, item) => total + item.quantity, 0))
		updateCartCount()
		window.addEventListener('cart-updated', updateCartCount)

		return () => window.removeEventListener('cart-updated', updateCartCount)
	}, [])
	useEffect(() => {
		let isMounted = true

		async function checkAdminStatus() {
			if (!session?.user?.id) {
				setIsAdmin(false)
				return
			}

			const { data: profile, error } = await supabase
				.from('profiles')
				.select('is_admin')
				.eq('id', session.user.id)
				.maybeSingle()

			if (isMounted) setIsAdmin(!error && profile?.is_admin === true)
		}

		checkAdminStatus()

		return () => {
			isMounted = false
		}
	}, [session?.user?.id])

	const accountItem = session ? { label: 'Profile', href: '/profile' } : { label: 'Log in', href: '/login' }
	const visibleNavItems = [...navItems.slice(0, -1), accountItem]

	const closeMenu = () => setIsMenuOpen(false)
	const handleNavClick = () => {
		closeMenu()
	}

	return (
		<>
		<header className="site-header relative sticky top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur">
			<div className="flex h-20 w-full items-center justify-between px-5 sm:px-8 lg:px-10">
				<Link
					to="/"
					onClick={closeMenu}
					className="text-2xl font-black tracking-wide text-primary sm:text-3xl"
				>
					<span>Pizza</span>
					<span className="text-[#3D5A2B]">Delight</span>
				</Link>

				<nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation ">
					{visibleNavItems.map((item) => (
						<NavLink
							key={item.href}
							to={item.href}
							onClick={handleNavClick}
							className={({ isActive }) => `site-nav-link relative rounded-lg px-4 py-2 text-2xl font-semibold transition-colors ${
								isActive ? 'text-primary' : 'text-slate-700 hover:text-primary'
							}`}
						>
							{item.label}
						</NavLink>
					))}
				</nav>

				<div className="flex items-center gap-2">
					<Link
						to={accountItem.href}
						aria-label={accountItem.label}
						className="hidden items-center gap-2 rounded-lg px-3 py-2 font-semibold text-slate-700 transition-colors hover:bg-primary/10 hover:text-primary lg:flex"
					>
						<FiUser size={22} />
						<span>{accountItem.label}</span>
					</Link>
					<button
						type="button"
						onClick={toggleTheme}
						aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
						title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
						className="theme-toggle grid size-10 place-items-center rounded-full text-slate-800 transition-colors hover:bg-primary/10 hover:text-primary"
					>
						{theme === 'dark' ? <FiSun size={22} /> : <FiMoon size={22} />}
					</button>
					<a
						href="tel:123456789"
						onClick={(event) => handleCallClick(event, setIsCallUnavailableOpen)}
						className="hidden items-center gap-2 rounded-lg bg-primary px-3 py-2 text-white transition-opacity hover:opacity-85 lg:flex"
					>
						<FiPhoneCall size={26} strokeWidth={1.8} />
						<span className="flex flex-col text-right leading-tight">
							<span className="text-xs font-semibold uppercase tracking-wide">Call us now</span>
							<span className="text-sm font-bold">123-456-789</span>
						</span>
					</a>
					<span className="hidden text-xl font-light text-primary lg:inline" aria-hidden="true">
						|
					</span>
					<Link
						to="/cart"
						type="button"
						aria-label="Shopping cart"
						className="relative grid size-10 place-items-center rounded-full text-slate-800 transition-colors hover:bg-primary/10 hover:text-primary"
					>
						<FiShoppingCart size={26} strokeWidth={1.8} />
						<span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white">
							{cartCount}
						</span>
					</Link>

					<button
						type="button"
						aria-expanded={isMenuOpen}
						aria-controls="mobile-navigation"
						aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
						onClick={() => setIsMenuOpen((open) => !open)}
						className="grid size-10 place-items-center rounded-full text-slate-800 transition-colors hover:bg-primary/10 hover:text-primary lg:hidden"
					>
						{isMenuOpen ? <FiX size={26} /> : <FiMenu size={26} />}
					</button>
				</div>
			</div>

			<nav
				id="mobile-navigation"
				aria-label="Mobile navigation"
				className={`site-mobile-nav absolute left-1/2 top-full z-50 mx-auto w-[90%] -translate-x-1/2 overflow-hidden border-t border-black/10 bg-white px-5 pb-5 pt-2 shadow-lg transition-all duration-300 ease-out lg:hidden ${
					isMenuOpen
						? 'max-h-125 translate-y-0 opacity-100'
						: 'pointer-events-none max-h-0 -translate-y-2 opacity-0'
				}`}
			>
				{visibleNavItems.map((item) => (
					<NavLink
						key={item.href}
						to={item.href}
						onClick={handleNavClick}
						className={({ isActive }) => `site-mobile-nav-link relative block rounded-lg border-b border-black/5 px-4 py-3 text-xl font-semibold transition-colors ${
							isActive ? 'text-primary' : 'text-slate-700 hover:text-primary'
						}`}
					>
						{item.label}
					</NavLink>
				))}
				<a
					href="tel:123456789"
					onClick={(event) => handleCallClick(event, setIsCallUnavailableOpen)}
					className="mt-4 flex items-center gap-3 rounded-lg bg-primary px-4 py-3 text-white transition-opacity hover:opacity-85"
				>
					<FiPhoneCall size={26} strokeWidth={1.8} />
					<span className="flex flex-col leading-tight">
						<span className="text-sm font-semibold uppercase tracking-wide">Call us now</span>
						<span className="text-base font-bold">123-456-789</span>
					</span>
				</a>
			</nav>
		</header>
		{isAdmin && createPortal(
			<Link
				to="/admin"
				aria-label="Open admin dashboard"
				title="Admin dashboard"
				className="fixed bottom-6 right-6 z-[100] grid size-14 place-items-center rounded-full bg-primary text-white shadow-lg transition hover:scale-105 hover:bg-[#8f1413] focus:outline-none focus:ring-4 focus:ring-primary/30"
			>
				<FiSettings size={25} />
			</Link>,
			document.body,
		)}
		<CallUnavailableDialog isOpen={isCallUnavailableOpen} onClose={() => setIsCallUnavailableOpen(false)} />
		</>
	)
}

export default Header
