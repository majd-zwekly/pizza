import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage.jsx'
import CartSuccessDialog from '../components/CartSuccessDialog.jsx'
import PizzaCard from '../components/PizzaCard.jsx'
import PizzaDetails from '../components/PizzaDetails.jsx'
import Spinner from '../components/spinnner.jsx'
import { addItemToCart, updateCartItem } from '../server/cartService.js'
import { getPizzas } from '../server/pizzaService.js'

function Menu() {
    const location = useLocation()
    const [pizzas, setPizzas] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedSizes, setSelectedSizes] = useState({})
    const [quantities, setQuantities] = useState({})
    const [selectedPizza, setSelectedPizza] = useState(null)
    const [isClosing, setIsClosing] = useState(false)
    const [isCartSuccessOpen, setIsCartSuccessOpen] = useState(false)
    const [editingCartItemId, setEditingCartItemId] = useState(null)

    useEffect(() => {
        async function loadPizzas() {
            try {
                const loadedPizzas = await getPizzas()
                setPizzas(loadedPizzas)
                const editItem = location.state?.editItem
                const loadedSizes = Object.fromEntries(
                    loadedPizzas.map((pizza) => {
                        const defaultPrice = pizza.prices?.find(
                            (price) => price.size?.toLowerCase() === 'small',
                        ) ?? pizza.prices?.[0]

                        const selectedSize = pizza.id === editItem?.pizzaId
                            ? editItem.size
                            : defaultPrice?.size ?? ''

                        return [pizza.id, selectedSize]
                    }),
                )
                const loadedQuantities = Object.fromEntries(loadedPizzas.map((pizza) => [
                    pizza.id,
                    pizza.id === editItem?.pizzaId ? editItem.quantity : 1,
                ]))
                setSelectedSizes(loadedSizes)
                setQuantities(loadedQuantities)
                if (editItem) {
                    setEditingCartItemId(editItem.cartItemId)
                    setSelectedPizza(loadedPizzas.find((pizza) => pizza.id === editItem.pizzaId) ?? null)
                }
            } catch (requestError) {
                setError(requestError.message || 'Unable to load the menu.')
            } finally {
                setIsLoading(false)
            }
        }

        loadPizzas()
    }, [])

    function addToCart(pizza) {
        const selectedSize = selectedSizes[pizza.id]
        const selectedPrice = pizza.prices?.find((price) => price.size === selectedSize)
        const cartItem = {
            id: `${pizza.id}-${selectedSize}`,
            pizzaId: pizza.id,
            title: pizza.title,
            imageUrl: pizza.imageUrl,
            size: selectedSize,
            price: selectedPrice?.price ?? 0,
            quantity: quantities[pizza.id] ?? 1,
        }

        try {
            if (editingCartItemId) {
                updateCartItem(editingCartItemId, cartItem)
            } else {
                addItemToCart(cartItem)
            }
            closeDetails()
            setEditingCartItemId(null)
            setIsCartSuccessOpen(true)
        } catch (requestError) {
            setError(requestError.message || 'Unable to add the pizza to your cart.')
        }
    }

    function closeDetails() {
        setIsClosing(true)
    }

    return (
        <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <p className="font-semibold uppercase tracking-[0.2em] text-primary">From our oven</p>
                    <h1 className="mt-3 text-4xl font-black text-slate-900 sm:text-6xl">Our menu</h1>
                </div>
                <Link to="/cart" className="rounded-lg bg-primary px-5 py-3 font-bold text-white hover:opacity-90">View cart</Link>
            </div>
            {isLoading && (
                <div className="mt-16 flex justify-center" aria-label="Loading menu">
                    <Spinner size="lg" />
                </div>
            )}

            {error && !isLoading && (
                <ErrorMessage message={error} />
            )}

            {!isLoading && !error && (
                <div className={`mt-10 grid gap-6 transition-all duration-500 ${selectedPizza ? 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]' : 'mx-auto max-w-3xl'}`}>
                    <div className={`space-y-5 transform-gpu transition-transform duration-500 ease-out will-change-transform ${selectedPizza ? 'lg:-translate-x-6' : 'translate-x-0'}`}>
                        {pizzas.map((pizza) => (
                            <PizzaCard
                                key={pizza.id}
                                pizza={pizza}
                                isSelected={selectedPizza?.id === pizza.id}
                                onClick={() => {
                                    setEditingCartItemId(null)
                                    setIsClosing(false)
                                    setSelectedPizza(pizza)
                                }}
                            />
                        ))}
                    </div>

                    {selectedPizza && (
                        <div
                            className={`${isClosing ? 'menu-overlay-exit' : 'menu-overlay-enter'} fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 lg:static lg:inset-auto lg:z-auto lg:block lg:bg-transparent lg:p-0`}
                            onClick={closeDetails}
                            onAnimationEnd={(event) => {
                                if (isClosing && event.target === event.currentTarget) {
                                    setSelectedPizza(null)
                                    setIsClosing(false)
                                }
                            }}
                        >
                            <PizzaDetails
                                pizza={selectedPizza}
                                selectedSize={selectedSizes[selectedPizza.id] ?? selectedPizza.prices?.[0]?.size}
                                quantity={quantities[selectedPizza.id] ?? 1}
                                onSizeChange={(size) => setSelectedSizes((current) => ({ ...current, [selectedPizza.id]: size }))}
                                onQuantityChange={(nextQuantity) => setQuantities((current) => ({ ...current, [selectedPizza.id]: nextQuantity }))}
                                onAddToCart={addToCart}
                                onClose={closeDetails}
                                isClosing={isClosing}
                            />
                        </div>
                    )}
                </div>
            )}

            <CartSuccessDialog isOpen={isCartSuccessOpen} onClose={() => setIsCartSuccessOpen(false)} />
        </main>
    )
}

export default Menu
