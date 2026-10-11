import { useEffect, useState } from 'react'
import { getCurrentSession, subscribeToAuthChanges } from '../server/authService.js'

export function useAuth() {
    const [session, setSession] = useState(null)
    const [isAuthLoading, setIsAuthLoading] = useState(true)

    useEffect(() => {
        let isMounted = true
        getCurrentSession().then(({ data: { session: currentSession } }) => {
            if (isMounted) {
                setSession(currentSession)
                setIsAuthLoading(false)
            }
        })

        const subscription = subscribeToAuthChanges((currentSession) => {
            if (isMounted) setSession(currentSession)
        })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    return { session, isAuthLoading }
}
