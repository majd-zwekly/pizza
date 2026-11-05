const userFacingPrefixes = [
    'unable to ',
    'please ',
    'your cart ',
    'choose ',
    'each item ',
    'the price ',
    'pizza name',
    'add at least ',
    'the pizza id ',
    'the signed-in user ',
]

export function getUserFacingError(error, fallback = 'Something went wrong. Please try again.') {
    const rawMessage = typeof error === 'string' ? error : error?.message
    const message = String(rawMessage || '').trim()
    const normalized = message.toLowerCase()

    if ((typeof navigator !== 'undefined' && !navigator.onLine) || normalized.includes('network') || normalized.includes('failed to fetch')) {
        return 'No internet connection. Check your connection and try again.'
    }

    if (normalized.includes('invalid login credentials') || normalized.includes('invalid email or password')) {
        return 'The email or password is incorrect.'
    }

    if (normalized.includes('email not confirmed')) {
        return 'Please confirm your email address before signing in.'
    }

    if (normalized.includes('rate limit') || normalized.includes('over_email_send_rate_limit')) {
        return 'Supabase email limit reached. Wait before trying again, or disable email confirmation for local testing.'
    }

    if (normalized.includes('already registered') || normalized.includes('already been registered')) {
        return 'This email is already registered. Try signing in instead.'
    }

    if (normalized.includes('password')) {
        return 'The password does not meet the required conditions.'
    }

    if (normalized.includes('jwt') || normalized.includes('auth session missing')) {
        return 'Your session has expired. Please sign in again.'
    }

    if (normalized.includes('permission denied') || normalized.includes('row-level security')) {
        return 'You do not have permission to complete this action.'
    }

    if (userFacingPrefixes.some((prefix) => normalized.startsWith(prefix))) return message

    return fallback
}
