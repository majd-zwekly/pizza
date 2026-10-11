import { useCallback, useEffect, useMemo, useState } from 'react'
import { FiDownload } from 'react-icons/fi'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { getAdminSales } from '../server/adminService.js'
import { formatOrderId } from '../utils/orderId.js'
import { AdminPageShell, Empty, Loading, RefreshButton } from './AdminOrders.jsx'

function AdminSales() {
    const [orders, setOrders] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [error, setError] = useState('')
    const loadSales = useCallback(async (refresh = false) => { if (refresh) { setIsRefreshing(true); setError('') } try { setOrders(await getAdminSales()) } catch (requestError) { setError(requestError.message || 'Unable to load sales.') } finally { setIsLoading(false); setIsRefreshing(false) } }, [])
    useEffect(() => { loadSales() }, [loadSales])

    const todayKey = new Date().toISOString().slice(0, 10)
    const todayOrders = useMemo(() => orders.filter((order) => order.created_at?.slice(0, 10) === todayKey), [orders, todayKey])
    const todayRevenue = todayOrders.reduce((total, order) => total + Number(order.total_price || 0), 0)
    const totalRevenue = orders.reduce((total, order) => total + Number(order.total_price || 0), 0)
    const deliveredRevenue = orders.filter((order) => order.status === 'delivered').reduce((total, order) => total + Number(order.total_price || 0), 0)

    function exportCsv() { const rows = [['Order', 'Customer', 'Date', 'Status', 'Total'], ...orders.map((order) => [order.id, order.customerName, order.created_at, order.status, order.total_price])]; const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const link = document.createElement('a'); link.href = url; link.download = 'pizza-sales.csv'; link.click(); URL.revokeObjectURL(url) }

    return <AdminPageShell title="Sales & order history" description="Review today's performance and the complete order record." action={<div className="flex gap-3"><button type="button" onClick={exportCsv} className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 font-bold text-slate-700 hover:border-primary hover:text-primary"><FiDownload /> Export CSV</button><RefreshButton isRefreshing={isRefreshing} onClick={() => loadSales(true)} /></div>}>
        {error && <ErrorMessage message={error} />}
        {isLoading ? <Loading /> : <><section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Today's orders" value={todayOrders.length} /><Metric label="Today's sales" value={`$${todayRevenue.toFixed(2)}`} /><Metric label="All-time sales" value={`$${totalRevenue.toFixed(2)}`} /><Metric label="Delivered sales" value={`$${deliveredRevenue.toFixed(2)}`} /></section><section className="mt-8 overflow-x-auto bg-white shadow-sm">{orders.length === 0 ? <Empty message="No sales recorded yet." /> : <table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-4">Order</th><th className="px-6 py-4">Customer</th><th className="px-6 py-4">Date</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Total</th></tr></thead><tbody className="divide-y divide-slate-100">{orders.map((order) => <tr key={order.id}><td className="px-6 py-4 font-bold" title={`Database id: ${order.id}`}>{formatOrderId(order.id)}</td><td className="px-6 py-4">{order.customerName}</td><td className="px-6 py-4 text-slate-600">{formatDate(order.created_at)}</td><td className="px-6 py-4 capitalize">{order.status?.replaceAll('_', ' ')}</td><td className="px-6 py-4 font-bold text-primary">${Number(order.total_price || 0).toFixed(2)}</td></tr>)}</tbody></table>}</section></>}
    </AdminPageShell>
}

function Metric({ label, value }) { return <article className="bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-black text-slate-900">{value}</p></article> }
function formatDate(value) { return value ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)) : 'No date' }
export default AdminSales
