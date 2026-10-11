import { useState } from 'react'
import { FiArrowRight, FiUser } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signUp } from '../server/authService.js'
import { getUserFacingError } from '../utils/errorMessage.js'

function SignUp() {
    const navigate = useNavigate()
    const location = useLocation()
    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    function updateField(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
        setError('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setMessage('')
        setIsSubmitting(true)
        const { data, error: signUpError } = await signUp(form)
        setIsSubmitting(false)

        if (signUpError) {
            setError(getUserFacingError(signUpError, 'Unable to create your account. Please try again.'))
            return
        }

        if (data.session) {
            navigate(location.state?.from || '/profile', { replace: true })
            return
        }

        setMessage('Account created. Check your email to confirm your account, then log in.')
    }

    return (
        <LoginLayout>
            <h2 className="text-3xl font-black text-slate-900">Join Pizza Delight</h2>
            <p className="mt-2 text-slate-500">Create an account and make your next order easier.</p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <label className="block text-sm font-bold text-slate-700">Full name<div className="relative mt-2"><FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input required name="name" value={form.name} onChange={updateField} className="w-full border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-primary" placeholder="Your name" /></div></label>
                <label className="block text-sm font-bold text-slate-700">Email address<input required name="email" value={form.email} onChange={updateField} type="email" className="mt-2 w-full border border-slate-200 py-3 px-4 outline-none transition focus:border-primary" placeholder="you@example.com" /></label>
                <label className="block text-sm font-bold text-slate-700">Password<input required minLength={6} name="password" value={form.password} onChange={updateField} type="password" className="mt-2 w-full border border-slate-200 py-3 px-4 outline-none transition focus:border-primary" placeholder="At least 6 characters" /></label>
                {error && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                {message && <p role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}
                <button disabled={isSubmitting} className="flex w-full items-center justify-center gap-3 bg-primary px-6 py-3.5 font-bold text-white transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60" type="submit">{isSubmitting ? 'Please wait...' : 'Create my account'}{!isSubmitting && <FiArrowRight />}</button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" state={location.state} className="font-bold text-primary hover:underline">Log in</Link></p>
        </LoginLayout>
    )
}

function LoginLayout({ children }) {
    return <main className="auth-page min-h-[calc(100vh-5rem)] bg-[#f7f3ee] px-5 py-12 sm:px-8 sm:py-20"><div className="mx-auto grid max-w-5xl overflow-hidden bg-white shadow-xl lg:grid-cols-[0.9fr_1.1fr]"><section className="bg-[#1d1d1d] px-7 py-10 text-white sm:p-12"><Link to="/" className="text-2xl font-black tracking-wide text-primary">Pizza<span className="text-[#9fbd73]">Delight</span></Link><p className="mt-16 text-sm font-semibold uppercase tracking-[0.25em] text-[#9fbd73]">Your table is ready</p><h1 className="mt-4 max-w-sm text-4xl font-black leading-tight sm:text-5xl">Good pizza starts with a good account.</h1><p className="mt-6 max-w-sm leading-7 text-white/65">Save your details, track your orders, and get your favourite pizza back on the table faster.</p></section><section className="auth-form px-7 py-10 sm:p-12">{children}</section></div></main>
}

export default SignUp
