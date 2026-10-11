import { useEffect, useState } from 'react'
import { FiEdit3, FiTrash2 } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'
import CartSuccessDialog from '../components/CartSuccessDialog.jsx'
import { getCart, removeItemFromCart } from '../server/cartService.js'

function Cart() {
    const navigate = useNavigate()
    const [cart, setCart] = useState([])
    const [isDeleteSuccessOpen, setIsDeleteSuccessOpen] = useState(false)

    useEffect(() => {
        const updateCart = () => setCart(getCart())
        updateCart()
        window.addEventListener('cart-updated', updateCart)

        return () => window.removeEventListener('cart-updated', updateCart)
    }, [])

    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0)
    const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)

    function handleRemoveItem(itemId) {
        removeItemFromCart(itemId)
        setIsDeleteSuccessOpen(true)
    }

    return (
        <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
            <p className="font-semibold uppercase tracking-[0.2em] text-primary">Your order</p>
            <h1 className="mt-3 text-4xl font-black text-slate-900 sm:text-6xl">Shopping cart</h1>
            <section className="mt-10 bg-white p-6 shadow-sm sm:p-8">
                {cart.length === 0 ? (
                    <div className="text-center">
                        <p className="text-lg text-slate-600">Your cart is empty.</p>
                        <Link to="/menu" className="mt-6 inline-block rounded-lg bg-primary px-6 py-3 font-bold text-white hover:opacity-90">Browse the menu</Link>
                    </div>
                ) : (
                    <>
                        <div className="space-y-4">
                            {cart.map((item) => (
                                <article key={item.id} className="flex items-center gap-4 border-b border-slate-200 pb-4">
                                    <img src={item.imageUrl} alt={item.title} width="80" height="80" loading="lazy" decoding="async" className="h-20 w-20 rounded-lg object-cover" />
                                    <div className="min-w-0 flex-1">
                                        <h2 className="font-bold text-slate-900">{item.title}</h2>
                                        <p className="text-sm text-slate-600">Size: {item.size}
                                            <br></br>
                                            Quantity: {item.quantity}
                                            <br></br>
                                            Unit price: ${item.price}
                                            </p>
                                            
                                            <p> </p>
                                    <p className="font-bold text-primary">Total ${(Number(item.price) * item.quantity).toFixed(2)}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/menu', {
                                            state: {
                                                editItem: {
                                                    cartItemId: item.id,
                                                    pizzaId: item.pizzaId,
                                                    size: item.size,
                                                    quantity: item.quantity,
                                                },
                                            },
                                        })}
                                        aria-label={`Edit ${item.title}`}
                                        title="Edit item"
                                        className="cursor-pointer rounded-lg p-3 text-slate-500 transition-colors hover:bg-primary/10 hover:text-primary"
                                    >
                                        <FiEdit3 size={26} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveItem(item.id)}
                                        aria-label={`Remove ${item.title} from cart`}
                                        title="Remove item"
                                        className="cursor-pointer rounded-lg p-3 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                    >
                                        <FiTrash2 size={26} />
                                    </button>
                                </article>
                            ))}
                        </div>
                        <div className="mt-8 border-t border-slate-200 pt-6">
                            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:justify-start">
                                <Link
                                    to="/menu"
                                    className="rounded-lg border border-primary px-5 py-3 text-center font-bold text-primary transition-colors hover:bg-primary/10"
                                >
                                    Continue shopping
                                </Link>
                            </div>
                            <h2 className="text-xl font-black text-slate-900">Order summary</h2>
                            <div className="mt-4 space-y-3 text-slate-600">
                                <div className="flex items-center justify-between">
                                    <span>Total pizzas</span>
                                    <span className="font-bold text-slate-900">{totalQuantity}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Items subtotal</span>
                                    <span className="font-bold text-slate-900">${total.toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                                <span className="text-lg font-bold text-slate-700">Invoice total</span>
                                <span className="text-2xl font-black text-primary">${total.toFixed(2)}</span>
                            </div>
                            <Link to="/checkout" className="mt-6 block rounded-lg bg-primary px-6 py-3 text-center font-bold text-white transition-opacity hover:opacity-90">
                                Checkout
                            </Link>
                        </div>
                    </>
                )}
            </section>
            <CartSuccessDialog
                isOpen={isDeleteSuccessOpen}
                onClose={() => setIsDeleteSuccessOpen(false)}
                title="Removed successfully"
                message="The pizza has been removed from your cart."
            />
        </main>
    )
}

export default Cart
