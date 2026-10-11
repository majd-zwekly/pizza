import { useCallback, useEffect, useState } from 'react'
import { FiHome, FiPackage, FiRefreshCw, FiShoppingBag, FiTrendingUp } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OrderStatusFilters from '../components/OrderStatusFilters.jsx'
import useNewOrderNotification from '../hooks/useNewOrderNotification.js'
import supabase from '../server/supabaseClient.js'
import { formatOrderId } from '../utils/orderId.js'

const orderStatuses = ['pending', 'preparing', 'ready', 'delivered']

function AdminDashboard() {
    const [orders, setOrders] = useState([])
    const [meals, setMeals] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')

    const loadDashboard = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setError('')
            setIsRefreshing(true)
        }

        const [ordersResult, mealsResult] = await Promise.all([
            supabase
                .from('orders')
                .select('id, user_id, total_price, status, created_at')
                .order('created_at', { ascending: false })
                .limit(10),
            supabase
                .from('meals')
                .select('id, title, price')
                .order('id', { ascending: true }),
        ])

        if (ordersResult.error || mealsResult.error) {
            setError(ordersResult.error?.message || mealsResult.error?.message || 'Unable to load dashboard data.')
        } else {
            const loadedOrders = ordersResult.data ?? []
            const userIds = [...new Set(loadedOrders.map((order) => order.user_id).filter(Boolean))]
            const profilesResult = userIds.length
                ? await supabase.from('profiles').select('id, full_name').in('id', userIds)
                : { data: [], error: null }

            if (profilesResult.error) {
                setError(profilesResult.error.message)
            }

            const namesByUserId = new Map(
                (profilesResult.data ?? []).map((profile) => [profile.id, profile.full_name]),
            )

            setOrders(loadedOrders.map((order) => ({
                ...order,
                customerName: namesByUserId.get(order.user_id) || 'Unknown customer',
            })))
            setMeals(mealsResult.data ?? [])
        }

        setIsLoading(false)
        setIsRefreshing(false)
    }, [])

    useEffect(() => {
        loadDashboard()
    }, [loadDashboard])

    const handleNewOrder = useCallback(async (newOrder) => {
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id, full_name')
            .eq('id', newOrder.user_id)
            .maybeSingle()

        if (profileError) {
            setError(profileError.message)
        }

        setOrders((currentOrders) => {
            if (currentOrders.some((order) => order.id === newOrder.id)) return currentOrders

            return [
                {
                    ...newOrder,
                    customerName: profile?.full_name || 'Unknown customer',
                },
                ...currentOrders,
            ].slice(0, 10)
        })
    }, [])

    const handleRealtimeError = useCallback((message) => {
        setError(`Live order updates unavailable: ${message}`)
    }, [])

    const { enableAudio, isAudioEnabled } = useNewOrderNotification(handleNewOrder, handleRealtimeError)

    async function updateOrderStatus(orderId, status) {
        const { error: updateError } = await supabase
            .from('orders')
            .update({ status })
            .eq('id', orderId)

        if (updateError) {
            setError(updateError.message)
            return
        }

        setOrders((currentOrders) => currentOrders.map((order) => (
            order.id === orderId ? { ...order, status } : order
        )))
    }

    const revenue = orders.reduce((total, order) => total + Number(order.total_price || 0), 0)
    const pendingOrders = orders.filter((order) => order.status === 'pending').length
    const filteredOrders = statusFilter === 'all'
        ? orders
        : orders.filter((order) => order.status === statusFilter)

    return (
        <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <p className="font-semibold uppercase tracking-[0.2em] text-primary">Pizza Delight</p>
                    <h1 className="mt-2 text-4xl font-black text-slate-900 sm:text-5xl">Admin dashboard</h1>
                    <p className="mt-3 text-slate-600">Manage orders and keep the menu up to date.</p>
                </div>
                <button
                    type="button"
                    onClick={() => loadDashboard(true)}
                    disabled={isRefreshing}
                    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 font-bold text-slate-700 hover:border-primary hover:text-primary disabled:opacity-60"
                >
                    <FiRefreshCw className={isRefreshing ? 'animate-spin' : ''} />
                    Refresh
                </button>
                <button
                    type="button"
                    onClick={enableAudio}
                    disabled={isAudioEnabled}
                    className="rounded-lg border border-primary bg-white px-4 py-3 font-bold text-primary hover:bg-primary hover:text-white disabled:cursor-default disabled:opacity-60"
                >
                    {isAudioEnabled ? 'Sound enabled' : 'Enable order sound'}
                </button>
            </div>

            {error && <div className="mt-6"><ErrorMessage message={error} /></div>}

            {isLoading ? (
                <div className="grid min-h-[30vh] place-items-center text-slate-600">Loading dashboard...</div>
            ) : (
                <>
                    <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard label="Recent orders" value={orders.length} icon={<FiShoppingBag />} />
                        <StatCard label="Pending orders" value={pendingOrders} icon={<FiPackage />} />
                        <StatCard label="Recent revenue" value={`$${revenue.toFixed(2)}`} icon={<FiTrendingUp />} />
                        <StatCard label="Menu items" value={meals.length} icon={<FiPackage />} />
                    </section>

                    <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
                        <section className="overflow-hidden bg-white shadow-sm">
                            <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
                                <h2 className="text-xl font-black text-slate-900">Recent orders</h2>
                            </div>
                            <div className="px-5 pt-5 sm:px-6">
                                <OrderStatusFilters value={statusFilter} onChange={setStatusFilter} />
                            </div>
                            {orders.length === 0 ? (
                                <p className="px-6 py-10 text-slate-600">No orders yet.</p>
                            ) : filteredOrders.length === 0 ? (
                                <p className="px-6 py-10 text-slate-600">No orders match this status.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[620px] text-left text-sm">
                                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                            <tr>
                                                <th className="px-5 py-3">Customer</th>
                                                <th className="px-5 py-3">Date</th>
                                                <th className="px-5 py-3">Total</th>
                                                <th className="px-5 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {filteredOrders.map((order) => (
                                                <tr key={order.id}>
                                                    <td className="px-5 py-4 font-bold text-slate-900">
                                                        {order.customerName}
                                                        <span className="mt-1 block text-xs font-normal text-slate-500" title={`Database id: ${order.id}`}>{formatOrderId(order.id)}</span>
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-600">{formatDate(order.created_at)}</td>
                                                    <td className="px-5 py-4 font-bold text-primary">${Number(order.total_price || 0).toFixed(2)}</td>
                                                    <td className="px-5 py-4">
                                                        <select
                                                            value={order.status || 'pending'}
                                                            onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                                                            className="border border-slate-300 bg-white px-2 py-2 text-sm capitalize outline-none focus:border-primary"
                                                            aria-label={`Status for ${formatOrderId(order.id)}`}
                                                        >
                                                            {orderStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="bg-white shadow-sm">
                            <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
                                <h2 className="text-xl font-black text-slate-900">Menu items</h2>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {meals.length === 0 ? <p className="px-6 py-10 text-slate-600">No menu items yet.</p> : meals.map((meal) => (
                                    <div key={meal.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                                        <span className="font-semibold text-slate-800">{meal.title}</span>
                                        <span className="text-sm font-bold text-primary">{formatMealPrice(meal.price)}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </>
            )}

            <Link
                to="/"
                aria-label="Go to website"
                title="Go to website"
                className="fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-primary text-white shadow-lg transition hover:scale-105 hover:bg-[#8f1413] focus:outline-none focus:ring-4 focus:ring-primary/30"
            >
                <FiHome size={25} />
            </Link>
        </main>
    )
}

function StatCard({ label, value, icon }) {
    return <article className="flex items-center justify-between bg-white p-5 shadow-sm"><div><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-black text-slate-900">{value}</p></div><span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary">{icon}</span></article>
}

function formatDate(value) {
    if (!value) return 'No date'
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value))
}

function formatMealPrice(price) {
    if (Array.isArray(price)) return `${price.length} sizes`
    return `$${Number(price || 0).toFixed(2)}`
}

export default AdminDashboard