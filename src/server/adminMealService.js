import supabase from './supabaseClient.js'

export async function getAdminMeals() {
    const { data, error } = await supabase
        .from('meals')
        .select('*')
        .order('id', { ascending: true })

    if (error) throw createMealError('loading pizzas', error)
    return data ?? []
}

export async function createAdminMeal(meal) {
    const payload = buildMealPayload(meal)
    const { data, error } = await supabase
        .from('meals')
        .insert(payload)
        .select('*')
        .single()

    if (error) throw createMealError('adding pizza', error)
    return data
}

export async function updateAdminMeal(mealId, meal) {
    if (mealId === null || mealId === undefined || mealId === '') {
        throw new Error('The pizza id is missing. Please reopen the edit form and try again.')
    }

    const payload = buildMealPayload(meal)
    const { error } = await supabase
        .from('meals')
        .update(payload)
        .eq('id', mealId)

    if (error) throw createMealError('updating pizza', error)
    return { id: mealId, ...payload }
}

export async function deleteAdminMeal(mealId) {
    const { error } = await supabase
        .from('meals')
        .delete()
        .eq('id', mealId)

    if (error) throw createMealError('deleting pizza', error)
}

function buildMealPayload(meal) {
    const title = String(meal.title ?? '').trim()
    const description = String(meal.description ?? '').trim()
    const imageUrl = String(meal.imageUrl ?? '').trim()
    const price = (meal.price ?? []).map((item) => ({
        size: String(item.size ?? '').trim(),
        price: Number(item.price),
    }))

    if (!title || !description || !imageUrl) {
        throw new Error('Pizza name, description, and image URL are required.')
    }

    if (!price.length || price.some((item) => !item.size || !Number.isFinite(item.price) || item.price < 0)) {
        throw new Error('Add at least one valid size and price.')
    }

    return {
        title,
        description,
        price,
        'image-url': imageUrl,
    }
}

function createMealError(stage, error) {
    const details = [error.message, error.code && `code: ${error.code}`, error.details, error.hint]
        .filter(Boolean)
        .join(' | ')

    return new Error(`Supabase failed while ${stage}: ${details || 'Unknown error'}`)
}
