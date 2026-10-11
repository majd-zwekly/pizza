import { orderStatuses } from '../server/adminService.js'

const statusLabels = {
    all: 'All',
    pending: 'Pending',
    preparing: 'Preparing',
    ready: 'Ready',
    delivered: 'Delivered',
}

export default function OrderStatusFilters({ value, onChange }) {
    const statuses = ['all', ...orderStatuses]

    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
            {statuses.map((status) => (
                <button
                    key={status}
                    type="button"
                    onClick={() => onChange(status)}
                    aria-pressed={value === status}
                    className={`rounded-lg border px-4 py-2 text-sm font-bold transition ${value === status
                        ? 'border-primary bg-primary text-white'
                        : 'border-slate-300 bg-white text-slate-600 hover:border-primary hover:text-primary'
                        }`}
                >
                    {statusLabels[status]}
                </button>
            ))}
        </div>
    )
}