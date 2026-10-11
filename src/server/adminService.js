import supabase from './supabaseClient.js'

export const orderStatuses = ['pending', 'preparing', 'ready', 'delivered']

export async function getAdminOrders({ limit } = {}) {
    let query = supabase
        .from('orders')
        .select('id, user_id, total_price, status, created_at')
        .order('created_at', { ascending: false })

    if (limit) query = query.limit(limit)

    const { data: orders, error: ordersError } = await query
    if (ordersError) throw ordersError

    const userIds = [...new Set((orders ?? []).map((order) => order.user_id).filter(Boolean))]
    const { data: profiles, error: profilesError } = userIds.length
        ? await supabase.from('profiles').select('id, full_name, phone, adress').in('id', userIds)
        : { data: [], error: null }

    if (profilesError) throw profilesError

    const profilesById = new Map((profiles ?? []).map((profile) => [profile.id, profile]))

    return (orders ?? []).map((order) => ({
        ...order,
        customer: profilesById.get(order.user_id) ?? null,
    }))
}

export async function updateAdminOrderStatus(orderId, status) {
    const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)

    if (error) throw error
}

export async function getAdminOrderItems(orderId) {
    const { data: items, error: itemsError } = await supabase
        .from('order_item')
        .select('order_id, meal_id, size, quantity, price_at_purchase')
        .eq('order_id', orderId)

    if (itemsError) throw itemsError

    const mealIds = [...new Set((items ?? []).map((item) => item.meal_id).filter(Boolean))]
    const { data: meals, error: mealsError } = mealIds.length
        ? await supabase.from('meals').select('id, title').in('id', mealIds)
        : { data: [], error: null }

    if (mealsError) throw mealsError

    const mealNamesById = new Map((meals ?? []).map((meal) => [meal.id, meal.title]))
    return (items ?? []).map((item) => ({
        ...item,
        mealTitle: mealNamesById.get(item.meal_id) || 'Unknown pizza',
    }))
}

export async function getAdminMeals() {
    const { data, error } = await supabase
        .from('meals')
        .select('id, title, description, price, image-url')
        .order('id', { ascending: true })

    if (error) throw error
    return data ?? []
}

export async function saveAdminMeal(meal) {
    const payload = {
        title: meal.title.trim(),
        description: meal.description.trim(),
        price: meal.price,
        'image-url': meal.imageUrl.trim(),
    }

    const query = meal.id
        ? supabase.from('meals').update(payload).eq('id', meal.id)
        : supabase.from('meals').insert(payload)

    const { error } = await query
    if (error) throw error
}

export async function deleteAdminMeal(mealId) {
    const { error } = await supabase.from('meals').delete().eq('id', mealId)
    if (error) throw error
}

export async function getAdminSales() {
    const { data, error } = await supabase
        .from('orders')
        .select('id, user_id, total_price, status, created_at')
        .order('created_at', { ascending: false })

    if (error) throw error

    const orders = data ?? []
    const userIds = [...new Set(orders.map((order) => order.user_id).filter(Boolean))]
    const { data: profiles, error: profilesError } = userIds.length
        ? await supabase.from('profiles').select('id, full_name').in('id', userIds)
        : { data: [], error: null }

    if (profilesError) throw profilesError

    const namesById = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name]))
    return orders.map((order) => ({
        ...order,
        customerName: namesById.get(order.user_id) || 'Unknown customer',
    }))
}
