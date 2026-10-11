const CART_KEY = 'pizza-cart'
export const MAX_CART_ITEM_QUANTITY = 20

export function getCart() {
    try {
        const storedCart = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
        return Array.isArray(storedCart)
            ? storedCart.filter((item) => isValidQuantity(item?.quantity))
            : []
    } catch {
        return []
    }
}

export function addItemToCart(cartItem) {
    if (!isValidQuantity(cartItem.quantity)) throw new Error('Choose a valid quantity.')

    const cart = getCart()
    const existingItem = cart.find((item) => item.id === cartItem.id)
    const quantity = Math.min(
        MAX_CART_ITEM_QUANTITY,
        (existingItem?.quantity ?? 0) + cartItem.quantity,
    )

    const updatedCart = existingItem
        ? cart.map((item) => item.id === cartItem.id
            ? { ...item, quantity }
            : item)
        : [...cart, cartItem]

    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart))
    window.dispatchEvent(new Event('cart-updated'))
}

export function removeItemFromCart(itemId) {
    const updatedCart = getCart().filter((item) => item.id !== itemId)

    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart))
    window.dispatchEvent(new Event('cart-updated'))
}

export function updateCartItem(itemId, updatedItem) {
    if (!isValidQuantity(updatedItem.quantity)) throw new Error('Choose a valid quantity.')

    const updatedCart = getCart().map((item) => item.id === itemId
        ? { ...updatedItem, quantity: Math.min(MAX_CART_ITEM_QUANTITY, updatedItem.quantity) }
        : item)

    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart))
    window.dispatchEvent(new Event('cart-updated'))
}

export function clearCart() {
    localStorage.removeItem(CART_KEY)
    window.dispatchEvent(new Event('cart-updated'))
}

function isValidQuantity(quantity) {
    return Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_CART_ITEM_QUANTITY
}