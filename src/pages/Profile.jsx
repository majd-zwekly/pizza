import { useEffect, useState } from 'react'
import { FiLogOut, FiMail, FiUser } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { signOut } from '../server/authService.js'
import { getUserOrders } from '../server/orderService.js'
import supabase from '../server/supabaseClient.js'
import { formatOrderId } from '../utils/orderId.js'

function Profile({ session }) {
    const navigate = useNavigate()
    const [orders, setOrders] = useState([])
    const [isLoadingOrders, setIsLoadingOrders] = useState(true)
    const [ordersError, setOrdersError] = useState('')

    useEffect(() => {
        let isMounted = true
        const userId = session.user.id

        function loadOrders() {
            return getUserOrders()
            .then((userOrders) => {
                if (isMounted) setOrders(userOrders)
            })
            .catch((requestError) => {
                if (isMounted) setOrdersError(requestError.message || 'Unable to load your orders.')
            })
            .finally(() => {
                if (isMounted) setIsLoadingOrders(false)
            })
        }

        loadOrders()

        const channel = supabase
            .channel(`user-orders-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'orders',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    if (!isMounted) return

                    if (payload.eventType === 'INSERT') {
                        setOrders((currentOrders) => currentOrders.some((order) => order.id === payload.new.id)
                            ? currentOrders
                            : [payload.new, ...currentOrders])
                    }

                    if (payload.eventType === 'UPDATE') {
                        setOrders((currentOrders) => currentOrders.map((order) => (
                            order.id === payload.new.id ? { ...order, ...payload.new } : order
                        )))
                    }

                    if (payload.eventType === 'DELETE') {
                        setOrders((currentOrders) => currentOrders.filter((order) => order.id !== payload.old.id))
                    }
                },
            )
            .subscribe((status) => {
                if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                    if (isMounted) setOrdersError('Live order updates are currently unavailable.')
                }
            })

        const syncInterval = window.setInterval(loadOrders, 5000)

        return () => {
            isMounted = false
            window.clearInterval(syncInterval)
            supabase.removeChannel(channel)
        }
    }, [session.user.id])

    async function handleSignOut() {
        await signOut()
        navigate('/', { replace: true })
    }

    const name = session.user.user_metadata?.full_name || 'Pizza customer'

    return (
        <main className="mx-auto min-h-[calc(100vh-5rem)] max-w-3xl px-5 py-12 sm:px-8 sm:py-20">
            <section className="bg-white p-7 shadow-sm sm:p-10">
                <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
                    <div className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
                        <FiUser size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Your account</p>
                        <h1 className="mt-1 text-3xl font-black text-slate-900">Profile</h1>
                    </div>
                </div>
                <div className="mt-8 space-y-5">
                    <div>
                        <p className="text-sm font-semibold text-slate-500">Name</p>
                        <p className="mt-1 text-lg font-bold text-slate-900">{name}</p>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-500">Email address</p>
                        <p className="mt-1 flex items-center gap-2 text-lg font-bold text-slate-900"><FiMail className="text-primary" />{session.user.email}</p>
                    </div>
                </div>
                <button type="button" onClick={handleSignOut} className="mt-10 flex items-center gap-2 bg-primary px-5 py-3 font-bold text-white transition hover:opacity-90">
                    <FiLogOut />
                    Log out
                </button>
            </section>
            <section className="mt-8 bg-white p-7 shadow-sm sm:p-10">
                <h2 className="text-2xl font-black text-slate-900">Your orders</h2>
                {ordersError && <div className="mt-5"><ErrorMessage message={ordersError} /></div>}
                {isLoadingOrders ? <p className="mt-5 text-slate-500">Loading orders...</p> : !ordersError && orders.length === 0 ? <p className="mt-5 text-slate-500">You have not placed any orders yet.</p> : <div className="mt-5 space-y-3">{orders.map((order) => <article key={order.id} className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 p-4"><div><p className="font-bold text-slate-900">{formatOrderId(order.id)}</p><p className="text-sm text-slate-500">{formatDate(order.created_at)}</p></div><div className="text-right"><p className="font-bold text-primary">${Number(order.total_price || 0).toFixed(2)}</p><p className="text-sm capitalize text-slate-600">{order.status?.replaceAll('_', ' ') || 'pending'}</p></div></article>)}</div>}
            </section>
        </main>
    )
}

function formatDate(value) {
    return value ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)) : 'No date'
}

export default Profile