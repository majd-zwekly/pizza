import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import supabase from '../server/supabaseClient.js'

function AdminRoute({ children }) {
    const [isLoading, setIsLoading] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        let isMounted = true

        async function checkAdminAccess() {
            const { data: { user }, error: userError } = await supabase.auth.getUser()

            if (userError || !user) {
                if (isMounted) {
                    setIsAdmin(false)
                    setIsLoading(false)
                }
                return
            }

            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('is_admin')
                .eq('id', user.id)
                .maybeSingle()

            if (isMounted) {
                setIsAdmin(!profileError && profile?.is_admin === true)
                setIsLoading(false)
            }
        }

        checkAdminAccess()

        return () => {
            isMounted = false
        }
    }, [])

    if (isLoading) {
        return <div className="grid min-h-[40vh] place-items-center text-slate-600">Checking access...</div>
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />
    }

    return children
}

export default AdminRoute