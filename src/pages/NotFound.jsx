import { FiArrowLeft, FiHome } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'

function NotFound() {
    const navigate = useNavigate()

    return (
        <main className="flex min-h-[calc(100vh-17rem)] items-center justify-center px-5 py-16 sm:px-8">
            <section className="w-full max-w-2xl text-center">
                <p className="text-8xl font-black leading-none text-primary sm:text-9xl">404</p>
                <p className="mt-8 font-semibold uppercase tracking-[0.2em] text-primary">Wrong turn at the oven</p>
                <h1 className="mt-3 text-3xl font-black text-slate-900 sm:text-5xl">This page is not on our menu</h1>
                <p className="mx-auto mt-5 max-w-lg text-lg leading-8 text-slate-600">
                    The page you are looking for may have moved, or the address may be incorrect.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary px-5 py-3 font-bold text-primary transition-colors hover:bg-primary/10"
                    >
                        <FiArrowLeft />
                        Go back
                    </button>
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-bold text-white transition-opacity hover:opacity-90"
                    >
                        <FiHome />
                        Back to home
                    </Link>
                </div>
            </section>
        </main>
    )
}

export default NotFound