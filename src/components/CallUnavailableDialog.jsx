import { useEffect } from 'react'
import { FiPhoneCall, FiX } from 'react-icons/fi'

function CallUnavailableDialog({ isOpen, onClose }) {
    useEffect(() => {
        if (!isOpen) return undefined

        function handleKeyDown(event) {
            if (event.key === 'Escape') onClose()
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-5"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                className="relative w-full max-w-md rounded-xl bg-white p-7 text-center shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-labelledby="call-unavailable-title"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="absolute right-4 top-4 text-slate-400 transition hover:text-slate-700"
                >
                    <FiX size={22} />
                </button>
                <FiPhoneCall className="mx-auto text-primary" size={42} />
                <h2 id="call-unavailable-title" className="mt-4 text-2xl font-black text-slate-900">
                    Call service unavailable
                </h2>
                <p className="mt-3 text-slate-600">
                    Our phone service is currently unavailable. Please try again later.
                </p>
                <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-lg bg-primary px-6 py-3 font-bold text-white transition hover:opacity-90"
                >
                    Close
                </button>
            </section>
        </div>
    )
}

export default CallUnavailableDialog
