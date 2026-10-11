import { useEffect } from 'react'
import { FiCheckCircle, FiX } from 'react-icons/fi'

function CartSuccessDialog({ isOpen, onClose, title = 'Added to cart successfully', message = 'Your pizza has been added to your cart.' }) {
    useEffect(() => {
        if (!isOpen) return undefined

        const timeoutId = window.setTimeout(onClose, 2000)
        return () => window.clearTimeout(timeoutId)
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
        <div className="fixed left-1/2 top-24 z-60 w-[calc(100%-2rem)] max-w-md -translate-x-1/2" role="alert">
            <div
                className="relative flex items-center gap-4 rounded-xl bg-emerald-600 p-5 text-white shadow-xl"
                aria-labelledby="cart-success-title"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close success message"
                    className="absolute right-3 top-3 cursor-pointer text-white/80 hover:text-white"
                >
                    <FiX size={22} />
                </button>
                <FiCheckCircle className="shrink-0" size={32} />
                <div>
                    <h2 id="cart-success-title" className="font-black">{title}</h2>
                    <p className="mt-1 text-sm text-white/90">{message}</p>
                </div>
            </div>
        </div>
    )
}

export default CartSuccessDialog
