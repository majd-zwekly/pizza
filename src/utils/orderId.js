export function formatOrderId(orderId) {
    const value = String(orderId ?? '')

    if (!value) return 'Unknown order'
    if (/^\d+$/.test(value)) return `ORDER-${value.padStart(6, '0')}`
    if (/^[0-9a-f-]{36}$/i.test(value)) return `ORDER-${value.slice(0, 8).toUpperCase()}`

    return `ORDER-${value}`
}
