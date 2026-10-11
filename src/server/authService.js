import supabase from './supabaseClient.js'

export function getCurrentSession() {
    return supabase.auth.getSession()
}

export function subscribeToAuthChanges(callback) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
    return data.subscription
}

export async function signIn({ email, password }) {
    const result = await supabase.auth.signInWithPassword({ email, password })

    if (!result.error && result.data.user) {
        try {
            await ensureProfile(result.data.user)
        } catch (error) {
            console.error('Supabase failed while creating profile after sign in:', error)
            throw new Error(`Profile setup failed: ${error.message}`)
        }
    }

    return result
}

export async function signUp({ name, email, password }) {
    const result = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
    })

    if (!result.error && result.data.session && result.data.user) {
        try {
            await ensureProfile(result.data.user)
        } catch (error) {
            console.error('Supabase failed while creating profile after sign up:', error)
            throw new Error(`Profile setup failed: ${error.message}`)
        }
    }

    return result
}

export function signOut() {
    return supabase.auth.signOut()
}

async function ensureProfile(user) {
    const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: user.user_metadata?.full_name ?? '',
    }, { onConflict: 'id' })

    if (error) {
        console.error('Supabase profile upsert error:', error)
        throw error
    }
}
