import { FiClock, FiMail, FiMapPin, FiPhoneCall } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import CallUnavailableDialog from '../components/CallUnavailableDialog.jsx'

const footerNavItems = [
	{ label: 'Home', href: '/' },
	{ label: 'About', href: '/about' },
	{ label: 'Menu', href: '/menu' },
	{ label: 'Log in', href: '/auth' },
]

function handleCallClick(event, setIsCallUnavailableOpen) {
	event.preventDefault()
	setIsCallUnavailableOpen(true)
}

function Footer() {
	const [isCallUnavailableOpen, setIsCallUnavailableOpen] = useState(false)

	return (
		<>
		<footer className="bg-[#1D1D1D] text-white">
			<div className="grid grid-cols-2 gap-3 border-t border-black/10 px-3 py-10 sm:gap-8 sm:px-8 sm:py-14 lg:grid-cols-4 lg:gap-12 lg:px-10 lg:py-16">
				<div className="lg:contents">
					<div>
						<Link to="/" className="text-xl font-black tracking-wide text-primary sm:text-3xl">
							<span>Pizza</span>
							<span className="text-[#3D5A2B]">Delight</span>
						</Link>
						<p className="mt-4 max-w-md text-xs leading-5 text-white sm:mt-5 sm:text-base sm:leading-7">
							Serving the most delicious pizzas made with fresh ingredients and traditional recipes since 2005.
						</p>
					</div>

					<div className="mt-7 space-y-4">
						<a
							href="https://maps.google.com/?q=123+Main+Street+New+York"
							target="_blank"
							rel="noreferrer"
							className="flex items-center gap-3 transition-colors hover:text-primary"
						>
							<FiMapPin className="shrink-0 text-primary" size={22} />
							<span className="text-xs sm:text-base">123 Main Street, New York</span>
						</a>
						<a href="tel:123456789" onClick={(event) => handleCallClick(event, setIsCallUnavailableOpen)} className="flex items-center gap-3 transition-colors hover:text-primary">
							<FiPhoneCall className="shrink-0 text-primary" size={22} />
							<span className="text-xs sm:text-base">123-456-789</span>
						</a>
						<a
							href="mailto:hello@pizzadelight.com"
							className="flex items-center gap-3 transition-colors hover:text-primary"
						>
							<FiMail className="shrink-0 text-primary" size={22} />
							<span className="break-all text-xs sm:text-base">hello@pizzadelight.com</span>
						</a>
					</div>
				</div>

				<div className="lg:contents">
					<div>
						<h2 className="text-base font-bold text-white sm:text-xl">Explore</h2>
						<nav className="mt-5 flex flex-col items-start gap-3" aria-label="Footer navigation">
							{footerNavItems.map((item) => (
								<Link
									key={item.href}
									to={item.href}
									className="text-xs font-semibold transition-colors hover:text-primary sm:text-base"
								>
									{item.label}
								</Link>
							))}
						</nav>
					</div>

					<div className="mt-8">
						<div className="flex items-start gap-1 text-base font-bold text-white sm:items-center sm:gap-2 sm:text-xl">
						<FiClock className="text-primary" size={22} />
						<span>Opening Hours</span>
						</div>
						<p className="mt-4 text-xs leading-5 text-white sm:mt-5 sm:text-base sm:leading-7">
							Monday - Sunday
							<br />
							11:00 AM - 11:00 PM
						</p>
					</div>
				</div>
			</div>

			<div className="border-t border-white/20 px-5 py-5 text-center text-sm text-white sm:px-8 lg:px-10">
				© 2026 Pizza Delight. All rights reserved.
			</div>
		</footer>
		<CallUnavailableDialog isOpen={isCallUnavailableOpen} onClose={() => setIsCallUnavailableOpen(false)} />
		</>
	)
}

export default Footer
