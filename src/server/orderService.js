import supabase from './supabaseClient.js'
import { MAX_CART_ITEM_QUANTITY } from './cartService.js'

export async function createOrder({ userId, customer, cart }) {
    if (!cart.length) throw new Error('Your cart is empty.')

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) throw new Error('Please log in before placing an order.')
    if (user.id !== userId) throw new Error('The signed-in user does not match the order owner.')

    const mealIds = [...new Set(cart.map((item) => item.pizzaId))]
    const { data: meals, error: mealsError } = await supabase
        .from('meals')
        .select('id, price')
        .in('id', mealIds)

    if (mealsError) throw createStageError('loading meals', mealsError)

    const pricesByMealId = new Map(meals.map((meal) => [meal.id, meal.price]))
    const orderItems = cart.map((item) => {
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_CART_ITEM_QUANTITY) {
            throw new Error(`Each item quantity must be a whole number between 1 and ${MAX_CART_ITEM_QUANTITY}.`)
        }

        const prices = pricesByMealId.get(item.pizzaId) ?? []
        const currentPrice = prices.find((price) => price.size === item.size)

        if (!currentPrice) throw new Error(`The price for ${item.title} is no longer available.`)

        return {
            meal_id: item.pizzaId,
            size: item.size,
            quantity: item.quantity,
            price_at_purchase: Number(currentPrice.price),
        }
    })

    const totalPrice = orderItems.reduce(
        (total, item) => total + item.price_at_purchase * item.quantity,
        0,
    )

    const profileUpdate = { id: userId, full_name: customer.name, phone: customer.phone }
    if (customer.address !== undefined) profileUpdate.adress = customer.address

    const { error: profileError } = await supabase
        .from('profiles')
        .upsert(profileUpdate, { onConflict: 'id' })

    if (profileError) throw createStageError('updating profile', profileError)

    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({ user_id: userId, total_price: totalPrice, status: 'pending' })
        .select('id')
        .single()

    if (orderError) throw createStageError('creating order', orderError)

    const { error: itemsError } = await supabase
        .from('order_item')
        .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

    if (itemsError) {
        await supabase.from('orders').delete().eq('id', order.id)
        throw createStageError('creating order items', itemsError)
    }

    return { orderId: order.id, totalPrice, status: 'pending' }
}

export async function getUserOrders() {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) throw new Error('Please log in to view your orders.')

    const { data, error } = await supabase
        .from('orders')
        .select('id, total_price, status, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    if (error) throw createStageError('loading your orders', error)
    return data ?? []
}

function createStageError(stage, error) {
    console.error(`Supabase error while ${stage}:`, error)
    return new Error(`Unable to ${stage}. Please try again.`)
}
// https://www.youtube.com/watch?v=5fiXEGdEK10&list=PLpwngcHZlPadhRwryAXw3mJWX5KH3T5L3&index=8&t=133s