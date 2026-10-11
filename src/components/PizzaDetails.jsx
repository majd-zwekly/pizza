import { FiMinus, FiPlus } from 'react-icons/fi'
import AddToCartButton from './AddToCartButton.jsx'
import fallbackImage from '../assets/home.webp'
import { MAX_CART_ITEM_QUANTITY } from '../server/cartService.js'

function PizzaDetails({ pizza, selectedSize, quantity, onSizeChange, onQuantityChange, onAddToCart, onClose, isClosing }) {
    const selectedPrice = pizza.prices?.find((price) => price.size === selectedSize)
    const unitPrice = Number(selectedPrice?.price ?? 0)
    const totalPrice = unitPrice * quantity

    return (
        <section onClick={(event) => event.stopPropagation()} className={`${isClosing ? 'details-panel-exit' : 'details-panel-enter'} max-h-[90vh] w-full overflow-y-auto border border-slate-200 bg-white p-6 opacity-100 shadow-xl sm:p-8 lg:max-h-none`} aria-label={`${pizza.title} details`}>
            <div className="mb-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Pizza details</p>
                        <h2 className="mt-1 text-3xl font-black text-slate-900">{pizza.title}</h2>
                    </div>
                    <button type="button" onClick={onClose} className="text-sm font-bold text-slate-500 hover:text-primary lg:hidden">Close</button>
                </div>
                <img
                    src={pizza.imageUrl || fallbackImage}
                    alt={pizza.title}
                    className="mt-5 h-56 w-full rounded-lg object-cover sm:h-64"
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                        event.currentTarget.src = fallbackImage
                    }}
                />
                <p className="mt-3 leading-7 text-slate-600">{pizza.description}</p>
            </div>

            <div className="grid gap-6">
                <fieldset>
                    <legend className="text-sm font-bold text-slate-700">Size</legend>
                    <div className="mt-2 flex flex-col gap-2">
                        {pizza.prices?.map((price) => (
                            <label key={price.size} className="flex cursor-pointer items-center gap-2 border border-slate-300 px-3 py-3 font-semibold has-checked:border-primary has-checked:bg-red-50">
                                <input
                                    type="radio"
                                    name={`details-size-${pizza.id}`}
                                    value={price.size}
                                    checked={selectedSize === price.size}
                                    onChange={(event) => onSizeChange(event.target.value)}
                                    className="accent-primary"
                                />
                                <span>{price.size}</span>
                                <span className="ml-auto text-primary">${price.price}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <div>
                    <span className="block text-sm font-bold text-slate-700">Quantity</span>
                    <div className="mt-2 flex w-full items-center justify-between border border-slate-300">
                        <button type="button" title="Decrease quantity" aria-label="Decrease quantity" onClick={() => onQuantityChange(Math.max(1, quantity - 1))} className="p-3 text-slate-700 hover:text-primary">
                            <FiMinus size={16} />
                        </button>
                        <span className="font-bold">{quantity}</span>
                        <button type="button" title="Increase quantity" aria-label="Increase quantity" onClick={() => onQuantityChange(Math.min(MAX_CART_ITEM_QUANTITY, quantity + 1))} className="p-3 text-slate-700 hover:text-primary">
                            <FiPlus size={16} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-8 border-t border-slate-200 pt-5">
                <p className="text-sm text-slate-600">Unit price: ${unitPrice.toFixed(2)}</p>
                <p className="text-2xl font-black text-primary">Total: ${totalPrice.toFixed(2)}</p>
                <AddToCartButton onClick={() => onAddToCart(pizza)} />
            </div>
        </section>
    )
}

export default PizzaDetails
