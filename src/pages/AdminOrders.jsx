import { Fragment, useCallback, useEffect, useState } from 'react'
import { FiChevronDown, FiChevronUp, FiRefreshCw } from 'react-icons/fi'
import ErrorMessage from '../components/ErrorMessage.jsx'
import OrderStatusFilters from '../components/OrderStatusFilters.jsx'
import { getAdminOrderItems, getAdminOrders, orderStatuses, updateAdminOrderStatus } from '../server/adminService.js'
import { formatOrderId } from '../utils/orderId.js'

function AdminOrders() {
    const [orders, setOrders] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [expandedOrderId, setExpandedOrderId] = useState(null)
    const [orderItems, setOrderItems] = useState({})
    const [itemsLoadingOrderId, setItemsLoadingOrderId] = useState(null)
    const [itemsError, setItemsError] = useState('')

    const loadOrders = useCallback(async (refresh = false) => {
        if (refresh) {
            setIsRefreshing(true)
            setError('')
        }
        try {
            setOrders(await getAdminOrders())
        } catch (requestError) {
            setError(requestError.message || 'Unable to load orders.')
        } finally {
            setIsLoading(false)
            setIsRefreshing(false)
        }
    }, [])

    useEffect(() => { loadOrders() }, [loadOrders])

    async function changeStatus(orderId, status) {
        try {
            await updateAdminOrderStatus(orderId, status)
            setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order))
        } catch (requestError) {
            setError(requestError.message || 'Unable to update order status.')
        }
    }

    async function toggleOrderDetails(orderId) {
        setItemsError('')
        if (expandedOrderId === orderId) {
            setExpandedOrderId(null)
            return
        }

        setExpandedOrderId(orderId)
        if (orderItems[orderId]) return

        setItemsLoadingOrderId(orderId)
        try {
            const items = await getAdminOrderItems(orderId)
            setOrderItems((current) => ({ ...current, [orderId]: items }))
        } catch (requestError) {
            setItemsError(requestError.message || 'Unable to load order details.')
        } finally {
            setItemsLoadingOrderId(null)
        }
    }

    const filteredOrders = statusFilter === 'all'
        ? orders
        : orders.filter((order) => order.status === statusFilter)

    return (
        <AdminPageShell title="Recent orders" description="Review customers and move each order through the kitchen workflow." action={<RefreshButton isRefreshing={isRefreshing} onClick={() => loadOrders(true)} />}>
            {error && <ErrorMessage message={error} />}
            {isLoading ? <Loading /> : orders.length === 0 ? <Empty message="No orders found." /> : (
                <>
                    <div className="mt-6">
                        <OrderStatusFilters value={statusFilter} onChange={setStatusFilter} />
                    </div>
                    {filteredOrders.length === 0 ? <Empty message="No orders match this status." /> : <div className="mt-6 overflow-x-auto bg-white shadow-sm">
                        <table className="w-full min-w-[860px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-4">Customer</th><th className="px-6 py-4">Contact</th><th className="px-6 py-4">Date</th><th className="px-6 py-4">Total</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Details</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredOrders.map((order) => <Fragment key={order.id}>
                            <tr>
                                <td className="px-6 py-5 font-bold text-slate-900">{order.customer?.full_name || 'Unknown customer'}<span className="mt-1 block text-xs font-normal text-slate-500" title={`Database id: ${order.id}`}>{formatOrderId(order.id)}</span></td>
                                <td className="px-6 py-5 text-slate-600">{order.customer?.phone || 'Not provided'}</td>
                                <td className="px-6 py-5 text-slate-600">{formatDate(order.created_at)}</td>
                                <td className="px-6 py-5 font-bold text-primary">${Number(order.total_price || 0).toFixed(2)}</td>
                                <td className="px-6 py-5"><select value={order.status || 'pending'} onChange={(event) => changeStatus(order.id, event.target.value)} className="border border-slate-300 bg-white px-3 py-2 capitalize outline-none focus:border-primary" aria-label={`Status for order ${order.id}`}>{orderStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></td>
                                <td className="px-6 py-5"><button type="button" onClick={() => toggleOrderDetails(order.id)} className="inline-flex items-center gap-2 font-bold text-primary hover:underline" aria-expanded={expandedOrderId === order.id}>{expandedOrderId === order.id ? <FiChevronUp /> : <FiChevronDown />} {expandedOrderId === order.id ? 'Hide' : 'View'}</button></td>
                            </tr>
                            {expandedOrderId === order.id && <tr><td colSpan="6" className="bg-slate-50 px-6 py-6"><OrderDetails order={order} items={orderItems[order.id]} isLoading={itemsLoadingOrderId === order.id} error={itemsError} /></td></tr>}
                            </Fragment>)}
                        </tbody>
                        </table>
                    </div>}
                </>
            )}
        </AdminPageShell>
    )
}

function OrderDetails({ order, items, isLoading, error }) {
    if (isLoading) return <p className="text-slate-500">Loading order details...</p>
    if (error) return <ErrorMessage message={error} />

    return <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
            <h3 className="font-black text-slate-900">Delivery details</h3>
            <dl className="mt-3 space-y-2 text-sm text-slate-600">
                <div><dt className="inline font-semibold text-slate-800">Name: </dt><dd className="inline">{order.customer?.full_name || 'Not provided'}</dd></div>
                <div><dt className="inline font-semibold text-slate-800">Phone: </dt><dd className="inline">{order.customer?.phone || 'Not provided'}</dd></div>
                <div><dt className="inline font-semibold text-slate-800">Address: </dt><dd className="inline">{order.customer?.adress || 'Not provided'}</dd></div>
            </dl>
        </div>
        <div>
            <h3 className="font-black text-slate-900">Order items</h3>
            {!items?.length ? <p className="mt-3 text-sm text-slate-500">No items found for this order.</p> : <div className="mt-3 overflow-hidden border border-slate-200 bg-white"><div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 bg-slate-100 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500"><span>Pizza</span><span>Qty</span><span>Price</span><span>Total</span></div>{items.map((item) => <div key={`${item.meal_id}-${item.size}`} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 border-t border-slate-100 px-4 py-3 text-sm"><span><strong>{item.mealTitle}</strong><span className="ml-2 text-slate-500">({item.size})</span></span><span>{item.quantity}</span><span>${Number(item.price_at_purchase || 0).toFixed(2)}</span><span className="font-bold">${(Number(item.price_at_purchase || 0) * item.quantity).toFixed(2)}</span></div>)}</div>}
        </div>
    </div>
}

export function AdminPageShell({ title, description, action, children }) { return <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="font-semibold uppercase tracking-[0.2em] text-primary">Pizza Delight admin</p><h1 className="mt-2 text-4xl font-black text-slate-900">{title}</h1><p className="mt-3 text-slate-600">{description}</p></div>{action}</div><div className="mt-8">{children}</div></section> }
export function RefreshButton({ isRefreshing, onClick }) { return <button type="button" onClick={onClick} disabled={isRefreshing} className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 font-bold text-slate-700 hover:border-primary hover:text-primary disabled:opacity-60"><FiRefreshCw className={isRefreshing ? 'animate-spin' : ''} /> Refresh</button> }
export function Loading() { return <div className="grid min-h-[30vh] place-items-center text-slate-600">Loading...</div> }
export function Empty({ message }) { return <div className="bg-white px-6 py-12 text-center text-slate-600 shadow-sm">{message}</div> }
function formatDate(value) { return value ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'No date' }
export default AdminOrders
