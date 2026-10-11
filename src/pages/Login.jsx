import { useEffect, useState } from 'react'
import { FiArrowRight, FiCheck, FiLock, FiMail } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getCurrentSession, signIn } from '../server/authService.js'
import { getUserFacingError } from '../utils/errorMessage.js'

function Login() {
    const navigate = useNavigate()
    const location = useLocation()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        getCurrentSession().then(({ data: { session } }) => {
            if (session) navigate(location.state?.from || '/profile', { replace: true })
        })
    }, [location.state, navigate])

    function updateField(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
        setError('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setIsSubmitting(true)
        const { error: signInError } = await signIn(form)
        setIsSubmitting(false)

        if (signInError) {
            setError(getUserFacingError(signInError, 'Unable to sign in. Please check your details and try again.'))
            return
        }

        navigate(location.state?.from || '/profile', { replace: true })
    }

    return (
        <AuthLayout>
            <AuthHeading title="Welcome back" description="Log in to continue your order." />
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <AuthInput label="Email address" name="email" type="email" value={form.email} onChange={updateField} icon={<FiMail />} placeholder="you@example.com" />
                <AuthInput label="Password" name="password" type="password" value={form.password} onChange={updateField} icon={<FiLock />} placeholder="At least 6 characters" minLength={6} />
                {error && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                <button disabled={isSubmitting} className="flex w-full items-center justify-center gap-3 bg-primary px-6 py-3.5 font-bold text-white transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60" type="submit">
                    {isSubmitting ? 'Please wait...' : 'Log in'}
                    {!isSubmitting && <FiArrowRight />}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">New customer? <Link to="/signup" state={location.state} className="font-bold text-primary hover:underline">Create an account</Link></p>
        </AuthLayout>
    )
}

function AuthLayout({ children }) {
    return (
        <main className="auth-page min-h-[calc(100vh-5rem)] bg-[#f7f3ee] px-5 py-12 sm:px-8 sm:py-20">
            <div className="mx-auto grid max-w-5xl overflow-hidden bg-white shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
                <section className="relative overflow-hidden bg-[#1d1d1d] px-7 py-10 text-white sm:p-12">
                    <div className="relative z-10">
                        <Link to="/" className="text-2xl font-black tracking-wide text-primary">Pizza<span className="text-[#9fbd73]">Delight</span></Link>
                        <p className="mt-16 text-sm font-semibold uppercase tracking-[0.25em] text-[#9fbd73]">Your table is ready</p>
                        <h1 className="mt-4 max-w-sm text-4xl font-black leading-tight sm:text-5xl">Good pizza starts with a good account.</h1>
                        <p className="mt-6 max-w-sm leading-7 text-white/65">Save your details, track your orders, and get your favourite pizza back on the table faster.</p>
                        <ul className="mt-10 space-y-4 text-sm text-white/85">
                            <li className="flex items-center gap-3"><FiCheck className="text-[#9fbd73]" /> Faster checkout</li>
                            <li className="flex items-center gap-3"><FiCheck className="text-[#9fbd73]" /> Order history in one place</li>
                            <li className="flex items-center gap-3"><FiCheck className="text-[#9fbd73]" /> Fresh pizza, fewer clicks</li>
                        </ul>
                    </div>
                    <div className="absolute -bottom-24 -right-20 size-64 rounded-full border-[26px] border-primary/70" aria-hidden="true" />
                </section>
                <section className="auth-form px-7 py-10 sm:p-12">{children}</section>
            </div>
        </main>
    )
}

function AuthHeading({ title, description }) {
    return <><h2 className="text-3xl font-black text-slate-900">{title}</h2><p className="mt-2 text-slate-500">{description}</p></>
}

function AuthInput({ label, icon, ...props }) {
    return <label className="block text-sm font-bold text-slate-700">{label}<div className="relative mt-2"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span><input required className="w-full border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-primary" {...props} /></div></label>
}

export default Login
